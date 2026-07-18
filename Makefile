SHELL := /bin/bash

.PHONY: install test build up down logs ps clean
install:
	npm run install:all

test:
	npm test

build:
	npm run build

up:
	docker compose up --build -d

down:
	docker compose down

logs:
	docker compose logs -f --tail=200

ps:
	docker compose ps

clean:
	docker compose down -v --remove-orphans
