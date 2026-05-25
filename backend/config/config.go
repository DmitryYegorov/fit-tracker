package config

import (
	"fmt"
	"os"

	"github.com/goccy/go-yaml"
)

type Config struct {
	Env  string      `yaml:"env"`
	Port string      `yaml:"port"`
	DB   *DBConfig   `yaml:"db"`
	Auth *AuthConfig `yaml:"auth"`
}

type DBConfig struct {
	Host     string `yaml:"db_host"`
	Name     string `yaml:"db_name"`
	User     string `yaml:"db_user"`
	Password string `yaml:"db_password"`
	Port     string `yaml:"db_port"`
}

type AuthConfig struct {
	JWTSecret string `yaml:"jwt_secret"`
}

func NewConfig() (*Config, error) {
	cfg := &Config{}

	data, err := os.ReadFile("./config/local.yml")
	if err != nil {
		return nil, fmt.Errorf("read config file: %w", err)
	}

	err = yaml.Unmarshal(data, cfg)
	if err != nil {
		return nil, fmt.Errorf("parse config yaml: %w", err)
	}

	// Задаем значение по умолчанию, если оно не было прочитано
	if cfg.Env == "" {
		cfg.Env = "development"
	}

	return cfg, nil
}
