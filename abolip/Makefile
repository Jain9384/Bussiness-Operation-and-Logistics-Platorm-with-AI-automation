.PHONY: up down build train-models lint test

# ─── Docker ───────────────────────────────────────────────────
up:
	docker compose -f docker/docker-compose.yml up -d

down:
	docker compose -f docker/docker-compose.yml down

build:
	docker compose -f docker/docker-compose.yml build

logs:
	docker compose -f docker/docker-compose.yml logs -f backend

restart:
	docker compose -f docker/docker-compose.yml restart backend

# ─── Local Dev ────────────────────────────────────────────────
dev-backend:
	cd backend && uvicorn main:app --reload --port 8000

dev-frontend:
	cd frontend && npm start

# ─── ML Training ──────────────────────────────────────────────
train-all: train-delay train-demand train-rl

train-delay:
	cd backend && MODELS_DIR=./models python ../ml_training/train_delay_model.py

train-demand:
	cd backend && MODELS_DIR=./models python ../ml_training/train_demand_model.py

train-rl:
	cd backend && MODELS_DIR=./models python ../ml_training/train_rl_model.py

# ─── Database ─────────────────────────────────────────────────
migrate:
	cd backend && alembic upgrade head

migration:
	cd backend && alembic revision --autogenerate -m "$(MSG)"

# ─── Testing ──────────────────────────────────────────────────
test:
	cd backend && pytest tests/ -v

# ─── Setup ────────────────────────────────────────────────────
setup:
	cp .env.example .env
	mkdir -p backend/models backend/data
	echo "✅ Setup complete. Edit .env and add your OPENAI_API_KEY"
	echo "Then run: make up"
