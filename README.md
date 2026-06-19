# संवेदना – Indian Sign Language Real-Time Translator

A real-time Indian Sign Language (ISL) translation web application that converts hand gestures captured via webcam into text, with multi-language support and text-to-speech output.

## Architecture

```
React Frontend (Vite, :5173)
        ↓ HTTP
Node/Express Backend (:5000)
        ↓ HTTP
Flask Python Backend (:5001)   ← ML model + MediaPipe + gTTS
```

## Prerequisites

- **Python 3.8+**
- **Node.js 18+**
- **MongoDB** *(optional — only required for user auth/login features)*

---

## Setup & Running

### 1. Python Backend (Flask – ML Inference)

```bash
# Install Python dependencies
pip3 install -r requirements.txt

# Start Flask server (port 5001)
python3 realtime_pred_api.py
```

### 2. Node Backend (Express – API proxy + Auth)

```bash
# Set your MongoDB URI in backend/.env (optional)
# MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/dbname

# Start Node server (port 5000)
node backend/app.js
```

### 3. React Frontend (Vite)

```bash
# Install frontend dependencies (only needed once)
npm install

# Start development server (port 5173)
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## Environment Variables

### `backend/.env`
| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string *(optional)* |
| `JWT_SECRET` | Secret key for JWT token signing |
| `PORT` | Node server port (default: 5000) |

### `.env` (root – frontend)
| Variable | Description |
|----------|-------------|
| `REACT_APP_EMAILJS_SERVICE_ID` | EmailJS service ID (for contact form) |
| `REACT_APP_EMAILJS_TEMPLATE_ID` | EmailJS template ID |
| `REACT_APP_EMAILJS_PUBLIC_KEY` | EmailJS public key |

---

## Supported Languages

English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi

## Key Files

| File | Purpose |
|------|---------|
| `realtime_pred_api.py` | Flask API — ML inference, TTS |
| `model.pkl` | Trained Random Forest model |
| `label_encoder.pkl` | Label encoder for predictions |
| `translations.py` | Translation dictionaries (all languages) |
| `backend/app.js` | Node/Express server entry point |
| `src/` | React frontend (Vite) |
