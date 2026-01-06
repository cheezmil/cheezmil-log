package main

import (
	"embed"
	"log"

	"github.com/cheezmil/cheezmil-log-api/config"
	"github.com/cheezmil/cheezmil-log-api/container"
	"github.com/cheezmil/cheezmil-log-api/serve"
)

//go:embed dist/*
var publicContent embed.FS

func main() {
	container := container.Container()
	err := container.Provide(func() *config.StaticConfig {
		return &config.StaticConfig{
			DirName: "dist",
			Files:   publicContent,
		}
	})

	if err != nil {
		log.Fatal(err)
	}

	serve.Run()
}
