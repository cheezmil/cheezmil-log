package middleware

import (
	"mime"
	"net"
	"path/filepath"
	"strings"

	"github.com/labstack/echo/v4"
)

func isHtml(ct string) bool {
	return strings.Contains(ct, "text/html")
}

func Cache() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			ct := mime.TypeByExtension(filepath.Ext(c.Request().RequestURI))
			contentControl := c.Response().Header().Get("Cache-Control")
			if ct != "" && !isHtml(ct) && contentControl == "" {
				host := c.Request().Host
				if h, _, err := net.SplitHostPort(host); err == nil {
					host = h
				}
				host = strings.TrimSpace(strings.ToLower(host))

				// Local rebuilds may reuse the same asset filename, so disable caching to avoid stale UI.
				if host == "localhost" || host == "127.0.0.1" {
					c.Response().Header().Set("Cache-Control", "no-store")
				} else {
					c.Response().Header().Set("Cache-Control", "max-age=86400")
				}
			}

			err := next(c)
			return err
		}
	}
}
