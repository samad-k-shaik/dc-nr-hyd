VENV := backend/.venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

.PHONY: install dev test

install:
	python3 -m venv $(VENV)
	$(PIP) install -r backend/requirements.txt -r backend/requirements-dev.txt

dev:
	$(VENV)/bin/uvicorn backend.app.main:create_app --factory --reload --host 0.0.0.0 --port 8080

test:
	$(VENV)/bin/ruff check .
	$(VENV)/bin/pytest
