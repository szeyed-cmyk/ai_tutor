# AI Tutor BD

AI Tutor for Bangladeshi students (Class 1-10) built with **Python + FastAPI**.  
Mobile & tablet responsive. Ready to deploy on **Render**.

## Features
- Landing pages (Home, About, Tutor)
- Chat interface with class & subject selection
- **Language selection**: Bangla or English (AI responds in selected language)
- **Voice input**: Works on PC and mobile (Web Speech API)
  - Click mic button → speak your question → auto-sends
  - Supports Bangla (bn-BD) and English (en-US)
- AI response is also spoken aloud (browser Text-to-Speech)
- Bangla + English support
- NCTB curriculum focused system prompt
- OpenRouter API for testing (free models available)
- Fully responsive (mobile, tablet, desktop)

## Project Structure (Vibe96 style)
```
ai-tutor-bd/
├── app/
│   ├── main.py              # FastAPI entry point
│   ├── config.py            # Settings
│   ├── api/
│   │   └── chat.py          # Chat endpoint
│   ├── templates/           # Jinja2 HTML pages
│   └── static/              # CSS + JS
├── requirements.txt
├── Procfile                 # For Render
├── render.yaml
├── .env.example
└── README.md
```

## Local Setup

1. Clone / copy the project
2. Create virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy environment file:
   ```bash
   cp .env.example .env
   ```
5. Add your OpenRouter API key in `.env`
6. Run:
   ```bash
   uvicorn app.main:app --reload
   ```
7. Open http://localhost:8000

## Deploy on Render

1. Push this folder to a GitHub repository
2. Go to [Render](https://render.com) → New → Web Service
3. Connect the repo
4. Build Command: `pip install -r requirements.txt`
5. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add Environment Variable:
   - `OPENROUTER_API_KEY` = your key
   - `MODEL_NAME` = `google/gemma-2-9b-it:free` (or any model)

Or use the included `render.yaml` as Blueprint.

## Free Models on OpenRouter (for testing)
- `google/gemma-2-9b-it:free`
- `meta-llama/llama-3.1-8b-instruct:free`
- `mistralai/mistral-7b-instruct:free`

## Notes
- Currently uses system prompt for NCTB alignment
- For production, add RAG with NCTB textbook PDFs
- Add authentication if you want user accounts later
