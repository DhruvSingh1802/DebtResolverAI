# Quickstart

## Prerequisites
- Python 3.10+, Node.js 18+, MongoDB, Docker [web:35]

## 1. Clone & Install
git clone https://github.com/yourusername/debt-resolver-ai.git
cd debt-resolver-ai

## 2. Backend Setup
cd backend
pip install -r requirements.txt
cp .env.example .env # Add MONGO_URI, API_KEYS
uvicorn main:app --reload
Backend runs at `http://localhost:8000` [web:35][web:39]

## 3. Frontend Setup
cd frontend
npm install
npm run dev
Frontend at `http://localhost:3000` [web:35]

## 4. Test AI Features
- Add debtor: POST `/api/debtors` with JSON profile
- Simulate negotiation: GET `/api/negotiate/{debtor_id}`
- View dashboard: `http://localhost:3000/dashboard` [web:33]

## Docker (Production)
docker-compose up -d

Troubleshoot: Check `docker logs backend` [memory:24]
