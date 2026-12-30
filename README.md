# Leaf Classification Deployment

Modern web application for classifying **Kemangi** (lemon basil) and **Seledri** (celery) leaf photographs using a Flask REST API backed by Keras/TensorFlow and a React (Vite + TypeScript) frontend.

## Architecture

- **Backend (`main.py`)**: Serves the Keras CNN model (`static/models/leaves_model.keras`) via JSON endpoints (`/api/health`, `/api/samples`, `/api/predict`) and serves the built React app from `frontend/dist/`.
- **Frontend (`frontend/`)**: React + Vite + TypeScript single-page app with drag-and-drop/browse/clipboard upload, one-click sample leaf testing, class probability breakdown, automatic light/dark theme support, and session history.

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Hasby23/Leaf_Classification_Deployment.git
   cd Leaf_Classification_Deployment
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt "numpy>=2.5.3,<2.6"
   ```
3. Install and build the React frontend:
   ```bash
   cd frontend
   npm install
   npm run build
   cd ..
   ```

## Usage

### Production / Single Server
Start Flask (serves both the API and built React UI):
```bash
python3 main.py
```
Open `http://localhost:2000/` in your browser and upload a Kemangi or Seledri photo (or click any built-in sample specimen).

### Development (Hot Reload)
Run Flask in one terminal (`python3 main.py`) and the Vite dev server in another:
```bash
cd frontend
npm run dev
```
Vite proxies `/api` and `/display` requests to Flask on port `2000`.