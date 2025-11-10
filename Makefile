SHELL := /bin/sh

.PHONY: up down logs seed test

up:
	docker compose up -d

down:
	docker compose down -v

logs:
	docker compose logs -f backend

seed:
	docker compose exec backend npm run seed

test:
	docker compose exec backend npm run test
