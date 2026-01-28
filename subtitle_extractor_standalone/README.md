# Corpus Forge: Subtitle Extractor (Standalone)

This directory contains an isolated version of the Subtitle Extractor tool, ready for debugging and development.

## Directory Structure
- `backend/`: Python Flask server (Proxy).
- `frontend/`: HTML/JS Client.

## 1. Backend Setup (Proxy)
The backend proxies requests to YouTube to bypass CORS and API restrictions.

### Requirements
- Python 3.10+
- Flask
- youtube-transcript-api == 0.6.2 (Strictly Pinned)

### Starting the Server
Open a terminal in `backend/` and run:

```bash
cd backend
chmod +x start_server.sh
./start_server.sh
```

This script will:
1. Create a virtual environment (`venv`).
2. Install dependencies (Flask, youtube-transcript-api).
3. Start the server on `http://0.0.0.0:8000`.

**Note:** If you see "AttributeError" regarding `get_transcript`, ensure you are using version `0.6.2`. The startup script handles this automatically.

## 2. Frontend Setup
The frontend is a static HTML/JS app.

### Starting the Client
Open a terminal in `frontend/` and run a simple HTTP server:

```bash
cd frontend
python3 -m http.server 8081
```

Access the tool at: `http://localhost:8081`

## Debugging Notes
- **Mode:** Select "Universal Proxy" in the UI.
- **Port:** The frontend expects the backend at `http://localhost:8000`.
- **Logs:** Check the browser console and the Python backend terminal for errors.
