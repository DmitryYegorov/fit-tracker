package config

import (
	"fmt"
	"os"

	"github.com/goccy/go-yaml"
)

type Config struct {
	Env  string `yaml:"env" default:"development"`
	Port string `yml:"port"`
}

func NewConfig() (*Config, error) {
	var cfg *Config

	data, err := os.ReadFile("./local.yml")
	if err != nil {
		return nil, fmt.Errorf("Cannot read config data from yaml: %w", err)
	}
	err = yaml.Unmarshal(data, &cfg)
	if err != nil {
		return nil, fmt.Errorf("Error during parsing config yaml file: %w", err)
	}

	return cfg, nil
}
