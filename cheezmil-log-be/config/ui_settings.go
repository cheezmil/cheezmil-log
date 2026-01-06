package config

import (
	"fmt"
	"os"
	"sync"

	"gopkg.in/yaml.v3"
)

// UISettings is persisted in config.yml (separated from config.json).
type UISettings struct {
	Settings UISettingsRoot `yaml:"settings" json:"settings"`
}

type UISettingsRoot struct {
	Home        UIHomeSettings        `yaml:"home" json:"home"`
	MiniProgram UIMiniProgramSettings `yaml:"miniProgram" json:"miniProgram"`
}

type UIHomeSettings struct {
	DefaultHomePath string `yaml:"defaultHomePath" json:"defaultHomePath"`
}

type UIMiniProgramSettings struct {
	HideMPEvalPluginTip bool `yaml:"hideMPEvalPluginTip" json:"hideMPEvalPluginTip"`
}

func defaultUISettings() UISettings {
	return UISettings{
		Settings: UISettingsRoot{
			Home: UIHomeSettings{
				DefaultHomePath: "/room-list",
			},
			MiniProgram: UIMiniProgramSettings{
				HideMPEvalPluginTip: false,
			},
		},
	}
}

var uiSettingsMu sync.Mutex

func LoadUISettingsFromFile(filePath string) (UISettings, error) {
	uiSettingsMu.Lock()
	defer uiSettingsMu.Unlock()

	cfg := defaultUISettings()

	bs, err := os.ReadFile(filePath)
	if os.IsNotExist(err) {
		return cfg, nil
	}
	if err != nil {
		return cfg, err
	}

	if err := yaml.Unmarshal(bs, &cfg); err != nil {
		return cfg, fmt.Errorf("parse yaml config %s error: %w", filePath, err)
	}

	// Normalize defaults
	if cfg.Settings.Home.DefaultHomePath == "" {
		cfg.Settings.Home.DefaultHomePath = "/room-list"
	}

	return cfg, nil
}

func SaveUISettingsToFile(filePath string, cfg UISettings) error {
	uiSettingsMu.Lock()
	defer uiSettingsMu.Unlock()

	if cfg.Settings.Home.DefaultHomePath == "" {
		cfg.Settings.Home.DefaultHomePath = "/room-list"
	}

	bs, err := yaml.Marshal(&cfg)
	if err != nil {
		return err
	}

	if err := os.WriteFile(filePath, bs, 0644); err != nil {
		return err
	}

	return nil
}

