package route

import (
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"strconv"
	"strings"

	"github.com/cheezmil/cheezmil-log-api/config"
	"github.com/cheezmil/cheezmil-log-api/data"
	"github.com/cheezmil/cheezmil-log-api/proxy"
	roomManagerPkg "github.com/cheezmil/cheezmil-log-api/room"
	"github.com/cheezmil/cheezmil-log-api/serve/common"
	"github.com/cheezmil/cheezmil-log-api/serve/mcp"
	selfMiddleware "github.com/cheezmil/cheezmil-log-api/serve/middleware"
	"github.com/cheezmil/cheezmil-log-api/serve/socket"
	"github.com/cheezmil/cheezmil-log-api/static"
	"github.com/cheezmil/cheezmil-log-api/storage"
	"github.com/labstack/echo/v4"
)

var blackTagName = []string{"page", "size", "from", "to"}

func include(arr []string, value string) bool {
	for _, v := range arr {
		if v == value {
			return true
		}
	}
	return false
}

func getTags(params url.Values) []*storage.Tag {
	tags := []*storage.Tag{}
	for k, v := range params {
		if !include(blackTagName, k) {
			tags = append(tags, &storage.Tag{
				Key:   k,
				Value: strings.Join(v, " "),
			})
		}
	}

	return tags
}

func getQueryList(c echo.Context) (*data.FileListQuery, error) {
	page := c.QueryParam("page")
	size := c.QueryParam("size")
	if page == "" || size == "" {
		return nil, fmt.Errorf("find logs need page and size")
	}

	pageNum, err := strconv.Atoi(page)
	if err != nil {
		return nil, err
	}

	sizeNum, err := strconv.Atoi(size)
	if err != nil {
		return nil, err
	}

	query := &data.FileListQuery{
		PageQuery: data.PageQuery{
			Size: sizeNum,
			Page: pageNum,
		},
		Tags: getTags(c.QueryParams()),
	}

	fromString := c.QueryParam("from")
	if fromString != "" {
		fromStringUnix, err := strconv.ParseInt(fromString, 10, 64)
		if err != nil {
			return nil, fmt.Errorf("from time format error %w", err)
		}
		query.From = &fromStringUnix
	}

	toString := c.QueryParam("to")

	if toString != "" {
		toStringUnix, err := strconv.ParseInt(toString, 10, 64)
		if err != nil {
			return nil, fmt.Errorf("to time format error %w", err)
		}

		query.To = &toStringUnix
	}
	return query, nil
}

func NewEcho(socket *socket.WebSocket, core *CoreApi, cfg *config.Config, proxyManager *proxy.ProxyManager, staticConfig *config.StaticConfig, roomManager *roomManagerPkg.RemoteRpcRoomManager) *echo.Echo {
	e := echo.New()
	e.Use(selfMiddleware.Logger())
	e.Use(selfMiddleware.Error())
	e.Use(selfMiddleware.CORS(cfg))
	e.HidePort = true
	e.HideBanner = true

	// MCP (Streamable HTTP) - same port, path: /mcp
	mcpHandler := mcp.NewHandler(roomManager)
	mcpRoute := e.Group("/mcp")
	mcpRoute.Use(selfMiddleware.Auth(cfg))
	mcpRoute.POST("", mcpHandler.Post)
	mcpRoute.POST("/", mcpHandler.Post)
	mcpRoute.GET("", mcpHandler.Get)
	mcpRoute.GET("/", mcpHandler.Get)
	mcpRoute.DELETE("", mcpHandler.Delete)
	mcpRoute.DELETE("/", mcpHandler.Delete)
	mcpRoute.Any("/*", mcpHandler.AnySubpath)

	route := e.Group("/api/v1")
	// MCP compatibility route: /api/v1/mcp (some clients/users might misconfigure)
	apiMcpRoute := route.Group("/mcp")
	apiMcpRoute.Use(selfMiddleware.Auth(cfg))
	apiMcpRoute.POST("", mcpHandler.Post)
	apiMcpRoute.POST("/", mcpHandler.Post)
	apiMcpRoute.GET("", mcpHandler.Get)
	apiMcpRoute.GET("/", mcpHandler.Get)
	apiMcpRoute.DELETE("", mcpHandler.Delete)
	apiMcpRoute.DELETE("/", mcpHandler.Delete)
	apiMcpRoute.Any("/*", mcpHandler.AnySubpath)

	// 公共路由 - 无需认证
	publicRoute := route.Group("")

	// 认证相关API
	publicRoute.POST("/auth/verify", func(c echo.Context) error {
		type PasswordRequest struct {
			Password string `json:"password"`
		}

		// 解析请求体中的密码
		var passwordReq PasswordRequest
		if err := c.Bind(&passwordReq); err != nil {
			return c.JSON(http.StatusBadRequest, common.NewErrorResponseWithCode("Invalid request format", "INVALID_REQUEST"))
		}

		// 检查是否设置了密码
		if !selfMiddleware.IsPasswordSet(cfg) {
			return c.JSON(http.StatusOK, common.NewErrorResponseWithCode("System password not set, please set a password first", "PASSWORD_REQUIRED"))
		}

		// 验证密码
		if !selfMiddleware.VerifyPassword(cfg, passwordReq.Password) {
			return c.JSON(http.StatusOK, common.NewErrorResponseWithCode("Incorrect password", "INVALID_PASSWORD"))
		}

		// 生成JWT令牌
		token, expirationHours, err := selfMiddleware.GenerateToken(cfg)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, common.NewErrorResponseWithCode("Failed to generate token", "TOKEN_GENERATION_FAILED"))
		}

		return c.JSON(http.StatusOK, common.NewSuccessResponse(map[string]interface{}{
			"message":   "Authentication successful",
			"token":     token,
			"expiresIn": expirationHours * 3600, // 过期时间，单位秒
		}))
	})

	// 无需认证的公共接口
	publicRoute.POST("/room/create", func(c echo.Context) error {
		socket.CreateRoom(c.Response(), c.Request())
		return nil
	})

	publicRoute.GET("/ws/room/join", func(c echo.Context) error {
		socket.JoinRoom(c.Response(), c.Request())
		return nil
	})

	publicRoute.GET("/room/check", func(c echo.Context) error {
		socket.CheckRoomSecret(c.Response(), c.Request())
		return nil
	})

	// UI settings (ui.yml) - can be read without auth
	publicRoute.GET("/config/ui", func(c echo.Context) error {
		uiPath, err := config.UISettingsPath()
		if err != nil {
			return c.JSON(http.StatusInternalServerError, common.NewErrorResponseWithCode(err.Error(), "CONFIG_PATH_FAILED"))
		}
		cfg, err := config.LoadUISettingsFromFile(uiPath)
		if err != nil {
			return c.JSON(http.StatusInternalServerError, common.NewErrorResponseWithCode(err.Error(), "CONFIG_READ_FAILED"))
		}
		return c.JSON(http.StatusOK, common.NewSuccessResponse(cfg.Settings))
	})

	// 受保护的路由组 - 需要认证
	protectedRoute := route.Group("")
	protectedRoute.Use(selfMiddleware.Auth(cfg))

	// 认证状态接口（无需认证，前端启动时用它判断是否需要弹出密码框）
	publicRoute.GET("/auth/status", func(c echo.Context) error {
		passwordConfigured := selfMiddleware.IsPasswordSet(cfg)
		// 无密码模式：直接认为已认证
		if !passwordConfigured {
			return c.JSON(http.StatusOK, common.NewSuccessResponse(map[string]any{
				"passwordConfigured": false,
				"authenticated":      true,
			}))
		}

		// 有密码：校验当前请求是否带有效 token（仅在需要校验时初始化 jwtSecret）
		selfMiddleware.InitJWTSecret(cfg)

		authHeader := c.Request().Header.Get("Authorization")
		authorized := false
		if authHeader != "" {
			parts := strings.Split(authHeader, " ")
			if len(parts) == 2 && parts[0] == "Bearer" {
				if _, err := selfMiddleware.ParseToken(parts[1]); err == nil {
					authorized = true
				}
			}
		}

		return c.JSON(http.StatusOK, common.NewSuccessResponse(map[string]any{
			"passwordConfigured": true,
			"authenticated":      authorized,
		}))
	})

	// 需要认证的API
	protectedRoute.GET("/room/list", func(c echo.Context) error {
		socket.ListRooms(c.Response(), c.Request())
		return nil
	})

	protectedRoute.PUT("/config/ui", func(c echo.Context) error {
		var body struct {
			Settings config.UISettingsRoot `json:"settings"`
		}
		if err := c.Bind(&body); err != nil {
			return c.JSON(http.StatusBadRequest, common.NewErrorResponseWithCode("Invalid request format", "INVALID_REQUEST"))
		}

		uiPath, err := config.UISettingsPath()
		if err != nil {
			return c.JSON(http.StatusInternalServerError, common.NewErrorResponseWithCode(err.Error(), "CONFIG_PATH_FAILED"))
		}
		if err := config.SaveUISettingsToFile(uiPath, config.UISettings{Settings: body.Settings}); err != nil {
			return c.JSON(http.StatusInternalServerError, common.NewErrorResponseWithCode(err.Error(), "CONFIG_WRITE_FAILED"))
		}

		return c.JSON(http.StatusOK, common.NewSuccessResponse(true))
	})

	protectedRoute.GET("/log/count", func(c echo.Context) error {
		key := c.QueryParam("key")
		result, err := core.data.CountLogsGroup(key)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(result))
	})

	protectedRoute.GET("/log/download", func(c echo.Context) error {
		fileId := c.QueryParam("fileId")
		machine, err := core.GetMachineIdByFileName(fileId)
		if err != nil {
			return err
		}
		if !core.IsSelfMachine(machine) {
			return proxyManager.Proxy(machine, c)
		}

		file, err := core.GetFile(fileId)
		if err != nil {
			return err
		}

		defer file.FileSteam.Close()
		c.Response().Header().Set("Content-Disposition", "attachment; filename="+file.Name)
		c.Response().Header().Set("Content-Type", "application/octet-stream")
		c.Response().Header().Set("Content-Length", strconv.FormatInt(file.Size, 10))
		_, err = io.Copy(c.Response().Writer, file.FileSteam)
		if err != nil {
			return err
		}

		return nil
	})

	protectedRoute.GET("/logGroup/list", func(c echo.Context) error {
		query, err := getQueryList(c)
		if err != nil {
			return err
		}

		logGroups, err := core.GetLogGroupList(query)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(logGroups))
	})

	protectedRoute.GET("/logGroup/files", func(c echo.Context) error {
		groupId := c.QueryParam("groupId")
		if groupId == "" {
			return fmt.Errorf("groupId is required")
		}

		logFiles, err := core.ListFilesInGroup(groupId)

		if err != nil {
			return err
		}
		return c.JSON(200, common.NewSuccessResponse(logFiles))
	})

	protectedRoute.GET("/log/list", func(c echo.Context) error {
		query, err := getQueryList(c)
		if err != nil {
			return err
		}

		logs, err := core.GetFileList(query)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(logs))
	})

	protectedRoute.DELETE("/log/delete", func(c echo.Context) error {
		if cfg.NotAllowedDeleteLog {
			return fmt.Errorf("not allowed delete log")
		}

		fileIds := c.QueryParams()["fileId"]
		for _, fileId := range fileIds {
			machine, err := core.GetMachineIdByFileName(fileId)
			if err != nil {
				return err
			}
			if !core.IsSelfMachine(machine) {
				return proxyManager.Proxy(machine, c)
			}

			err = core.DeleteFile(fileId)
			if err != nil {
				return err
			}
		}

		return c.JSON(200, common.NewSuccessResponse(true))
	})

	protectedRoute.DELETE("/logGroup/delete", func(c echo.Context) error {
		if cfg.NotAllowedDeleteLog {
			return fmt.Errorf("not allowed delete log")
		}

		groupIds := c.QueryParams()["groupId"]
		for _, groupId := range groupIds {
			err := core.DeleteLogGroup(groupId)
			if err != nil {
				return err
			}

		}

		return c.JSON(200, common.NewSuccessResponse(true))
	})

	// 以下是需要公开的上传接口
	publicRoute.POST("/logGroup/upload", func(c echo.Context) error {
		file, err := c.FormFile("log")
		if err != nil {
			return err
		}

		src, err := file.Open()
		if err != nil {
			return fmt.Errorf("open upload file error: %w", err)
		}

		defer src.Close()
		fileBs, err := io.ReadAll(src)
		if err != nil {
			return fmt.Errorf("read upload file error: %w", err)
		}

		ts := getTags(c.QueryParams())

		groupId := c.QueryParam("groupId")
		if groupId == "" {
			return fmt.Errorf("groupId is required")
		}

		logFile := &storage.LogGroupFile{
			LogFile: storage.LogFile{
				Tags:       ts,
				Name:       file.Filename,
				Size:       file.Size,
				UpdateFile: fileBs,
			},
			GroupId: groupId,
		}

		createFile, err := core.CreateLogGroupFile(logFile)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(createFile))
	})

	publicRoute.POST("/jsonLog/upload", func(c echo.Context) error {
		fileName := c.QueryParam("name")
		body, err := io.ReadAll(c.Request().Body)
		if err != nil {
			return fmt.Errorf("open upload file error: %w", err)
		}

		logFile := &storage.LogFile{
			Tags:       getTags(c.QueryParams()),
			Name:       fileName,
			Size:       int64(len(body)),
			UpdateFile: body,
		}

		createFile, err := core.CreateFile(logFile)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(createFile))
	})

	publicRoute.POST("/log/upload", func(c echo.Context) error {
		file, err := c.FormFile("log")
		if err != nil {
			return err
		}

		src, err := file.Open()
		if err != nil {
			return fmt.Errorf("open upload file error: %w", err)
		}

		defer src.Close()
		fileBs, err := io.ReadAll(src)
		if err != nil {
			return fmt.Errorf("read upload file error: %w", err)
		}

		logFile := &storage.LogFile{
			Tags:       getTags(c.QueryParams()),
			Name:       file.Filename,
			Size:       file.Size,
			UpdateFile: fileBs,
		}

		createFile, err := core.CreateFile(logFile)
		if err != nil {
			return err
		}

		return c.JSON(200, common.NewSuccessResponse(createFile))
	})

	viteProxyRaw := strings.TrimSpace(os.Getenv("CHEEZMIL_LOG_DEV_VITE_PROXY"))
	if viteProxyRaw != "" {
		viteProxyURL, err := url.Parse(viteProxyRaw)
		if err != nil || viteProxyURL.Scheme == "" || viteProxyURL.Host == "" {
			panic(fmt.Errorf("invalid CHEEZMIL_LOG_DEV_VITE_PROXY=%q", viteProxyRaw))
		}

		rp := httputil.NewSingleHostReverseProxy(viteProxyURL)
		originalDirector := rp.Director
		rp.Director = func(r *http.Request) {
			originalDirector(r)
			r.Host = viteProxyURL.Host
		}
		rp.ErrorHandler = func(w http.ResponseWriter, r *http.Request, e error) {
			w.WriteHeader(http.StatusBadGateway)
			_, _ = w.Write([]byte("dev proxy error: " + e.Error()))
		}

		e.Any("/*", func(c echo.Context) error {
			rp.ServeHTTP(c.Response(), c.Request())
			return nil
		})
	} else if staticConfig != nil {
		dist, err := fs.Sub(staticConfig.Files, "dist")
		if err != nil {
			panic(err)
		}

		ff := static.NewFallbackFS(
			dist,
			"index.html",
		)

		e.GET(
			"/*",
			echo.WrapHandler(
				http.FileServer(http.FS(ff))),
			selfMiddleware.Cache(),
		)
	}

	return e
}
