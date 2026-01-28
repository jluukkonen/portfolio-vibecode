#!/bin/bash
echo "Killing any process on port 8000..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
pkill -f "main.py" || true

echo "Cleaning old venv..."
rm -rf venv

echo "Creating new virtual environment..."
python3 -m venv venv

echo "Installing dependencies..."
./venv/bin/pip install -r requirements.txt

echo "Starting Server (Flask)..."
./venv/bin/python main.py
