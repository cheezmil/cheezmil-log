package config

import (
	"fmt"
	"os"
	"path/filepath"
)

const (
	UserConfigDirName  = ".cheezmil-log"
	MainConfigFileName = "config.yml"
	UISettingsFileName = "ui.yml"
)

func userHomeDir() (string, error) {
	home, err := os.UserHomeDir()
	if err != nil {
		return "", fmt.Errorf("get user home dir error %w", err)
	}
	if home == "" {
		return "", fmt.Errorf("get user home dir error: empty home dir")
	}
	return home, nil
}

func EnsureUserConfigDir() (string, error) {
	home, err := userHomeDir()
	if err != nil {
		return "", err
	}
	dir := filepath.Join(home, UserConfigDirName)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", fmt.Errorf("create user config dir %s error %w", dir, err)
	}
	return dir, nil
}

func MainConfigPath() (string, error) {
	dir, err := EnsureUserConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, MainConfigFileName), nil
}

func UISettingsPath() (string, error) {
	dir, err := EnsureUserConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, UISettingsFileName), nil
}

