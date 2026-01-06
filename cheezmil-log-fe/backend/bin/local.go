package main

import (
	"log"

	"github.com/cheezmil/cheezmil-log-api/config"
	"github.com/cheezmil/cheezmil-log-api/container"
	"github.com/cheezmil/cheezmil-log-api/serve"
)

func main() {
	container := container.Container()
	err := container.Provide(func() *config.StaticConfig {
		return nil
	})

	if err != nil {
		log.Fatal(err)
	}
	serve.Run()
}
