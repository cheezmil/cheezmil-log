package config

import (
	"fmt"
	"io/fs"
	"os"
	"path/filepath"

	"gopkg.in/yaml.v3"
)

type CorsConfig struct {
	AllowOrigins  []string `json:"allowOrigins" yaml:"allowOrigins"`
	AllowMethods  []string `json:"allowMethods" yaml:"allowMethods"`
	AllowHeaders  []string `json:"allowHeaders" yaml:"allowHeaders"`
	ExposeHeaders []string `json:"exposeHeaders" yaml:"exposeHeaders"`
}

type DatabaseConfig struct {
	MySQLURL string `json:"mysqlUrl" yaml:"mysqlUrl"` // MySQL connection URL, if empty use SQLite
}

type StorageConfig struct {
	LogDirName       string `json:"logDir" yaml:"logDir"`
	BaseDir          string `json:"baseDir" yaml:"baseDir"`
	KeyId            string `json:"keyId" yaml:"keyId"`
	Secret           string `json:"secret" yaml:"secret"`
	Region           string `json:"region" yaml:"region"`
	Endpoint         string `json:"endpoint" yaml:"endpoint"`
	Bucket           string `json:"bucket" yaml:"bucket"`
	S3ForcePathStyle bool   `json:"s3ForcePathStyle" yaml:"s3ForcePathStyle"`
}

func (s *StorageConfig) GetLogDir() string {
	if s.LogDirName == "" {
		return "log"
	}

	return s.LogDirName
}

// Config 应用配置结构体
type Config struct {
	Port                string          `json:"port" yaml:"port"`
	Debug               bool            `json:"debug" yaml:"debug"`
	NotAllowedDeleteLog bool            `json:"notAllowedDeleteLog" yaml:"notAllowedDeleteLog"`
	RpcAddress          []*Address      `json:"rpcAddress" yaml:"rpcAddress"`
	SelfRpcAddress      *Address        `json:"selfRpcAddress" yaml:"selfRpcAddress"`
	CorsConfig          *CorsConfig     `json:"corsConfig" yaml:"corsConfig"`
	StorageConfig       *StorageConfig  `json:"storageConfig" yaml:"storageConfig"`
	DatabaseConfig      *DatabaseConfig `json:"databaseConfig" yaml:"databaseConfig"`
	MaxRoomNumber       int             `json:"maxRoomNumber" yaml:"maxRoomNumber"`
	// max log file size, unit is mb
	MaxLogFileSizeOfMB int64 `json:"maxLogFileSizeOfMB" yaml:"maxLogFileSizeOfMB"`
	// max log file size, unit is day
	MaxLogLifeTimeOfHour int64       `json:"maxLogLifeTimeOfHour" yaml:"maxLogLifeTimeOfHour"`
	AuthConfig           *AuthConfig `json:"authConfig" yaml:"authConfig"`
}

func (c *Config) GetLogDir() string {
	if c.StorageConfig == nil {
		return "log"
	}

	return c.StorageConfig.GetLogDir()
}

// 保存配置到文件
func (c *Config) Save() error {
	p, err := MainConfigPath()
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		return fmt.Errorf("create config dir %s error %w", filepath.Dir(p), err)
	}
	data, err := yaml.Marshal(c)
	if err != nil {
		return err
	}
	return os.WriteFile(p, data, 0o644)
}

// AuthConfig 认证配置结构体
type AuthConfig struct {
	Password        string `json:"password" yaml:"password"`               // 认证密码
	JwtSecret       string `json:"jwtSecret" yaml:"jwtSecret"`             // JWT密钥
	TokenExpiration int    `json:"tokenExpiration" yaml:"tokenExpiration"` // 令牌过期时间(小时)
}

func (c *Config) IsRemoteStorage() bool {
	return c.StorageConfig != nil
}

func (c *Config) GetMaxLogLifeTimeOfHour() int64 {
	if c.MaxLogLifeTimeOfHour <= 0 {
		return 30 * 24 // default log life 30 day
	}

	return c.MaxLogLifeTimeOfHour
}

func (c *Config) GetMaxLogFileSizeOfMB() int64 {
	if c.MaxLogFileSizeOfMB <= 0 {
		return 10 * 1024 // default log size 10GB
	}

	return c.MaxLogFileSizeOfMB
}

func (c *Config) GetMaxRoomNumber() int {
	if c.MaxRoomNumber <= 0 {
		return 500
	}

	return c.MaxRoomNumber
}

type Address struct {
	Ip   string `json:"ip" yaml:"ip"`
	Port string `json:"port" yaml:"port"`
}

type StaticConfig struct {
	DirName string
	Files   fs.FS
	GitHash string
	Version string
}
