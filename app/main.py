from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse
from pathlib import Path
from app.api.chat import router as chat_router
from app.config import settings

# Base directory for templates and static
BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(title=settings.APP_TITLE)

# Mount static files
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

# Templates
templates = Jinja2Templates(directory=BASE_DIR / "templates")

# Include API router
app.include_router(chat_router)

@app.get("/", response_class=HTMLResponse)
async def landing(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/about", response_class=HTMLResponse)
async def about(request: Request):
    return templates.TemplateResponse("about.html", {"request": request})

@app.get("/tutor", response_class=HTMLResponse)
async def tutor(request: Request):
    return templates.TemplateResponse("tutor.html", {"request": request})

@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}