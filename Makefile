# Why this file: one short command for each everyday job, the same on every computer.

VENV := backend/.venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

.PHONY: install dev dev-api dev-ui test test-api test-ui

install:
	python3 -m venv $(VENV)
	$(PIP) install -r backend/requirements.txt -r backend/requirements-dev.txt
	cd frontend && npm ci

# Starts the backend and the UI together. Ctrl+C stops both.
dev:
	$(MAKE) -j2 dev-api dev-ui

dev-api:
	$(VENV)/bin/uvicorn backend.app.main:create_app --factory --reload --host 0.0.0.0 --port 8080

dev-ui:
	cd frontend && npm run dev

test: test-api test-ui

test-api:
	$(VENV)/bin/ruff check .
	$(VENV)/bin/pytest

test-ui:
	cd frontend && npm run lint && npm test && npm run build
