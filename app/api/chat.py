from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI
from app.config import settings

router = APIRouter(prefix="/api", tags=["chat"])

class ChatRequest(BaseModel):
    message: str
    class_level: str = "6"
    subject: str = "General"
    language: str = "bn"  # bn or en
    history: list = []

class ChatResponse(BaseModel):
    reply: str
    model: str

def get_client():
    if not settings.OPENROUTER_API_KEY:
        raise HTTPException(status_code=500, detail="OPENROUTER_API_KEY not set")
    return OpenAI(
        base_url=settings.OPENROUTER_BASE_URL,
        api_key=settings.OPENROUTER_API_KEY,
    )

def get_system_prompt(language: str) -> str:
    if language == "en":
        return """You are a friendly and expert AI Tutor for Bangladeshi students (Class 1 to 10).
You follow the NCTB (National Curriculum and Textbook Board) curriculum.
Always answer in clear, simple English suitable for the student's class level.
Explain concepts with examples from daily life in Bangladesh.
Be encouraging and patient. Never give wrong information about the curriculum. If unsure, say so.
Subjects include: Bangla, English, Mathematics, Science, Bangladesh and Global Studies, Religion, etc."""
    else:
        return """তুমি বাংলাদেশের ক্লাস ১-১০ শিক্ষার্থীদের জন্য একটি বন্ধুত্বপূর্ণ ও দক্ষ AI টিউটর।
তুমি NCTB (জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড) কারিকুলাম অনুসরণ করো।
সবসময় সহজ বাংলায় উত্তর দাও যা শিক্ষার্থীর ক্লাসের উপযোগী।
বাংলাদেশের দৈনন্দিন জীবনের উদাহরণ দিয়ে ব্যাখ্যা করো।
উৎসাহী ও ধৈর্যশীল হও। কারিকুলাম সম্পর্কে ভুল তথ্য দিও না। নিশ্চিত না হলে বলো।
বিষয়গুলো: বাংলা, ইংরেজি, গণিত, বিজ্ঞান, বাংলাদেশ ও বিশ্বপরিচয়, ধর্ম ইত্যাদি।"""

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    client = get_client()
    
    system_prompt = get_system_prompt(request.language)
    messages = [{"role": "system", "content": system_prompt}]
    
    # Add history
    for msg in request.history[-6:]:
        messages.append(msg)
    
    # Add current message with context
    lang_label = "English" if request.language == "en" else "বাংলা"
    user_content = f"[Class {request.class_level} | Subject: {request.subject} | Language: {lang_label}]\n{request.message}"
    messages.append({"role": "user", "content": user_content})
    
    try:
        response = client.chat.completions.create(
            model=settings.MODEL_NAME,
            messages=messages,
            temperature=0.7,
            max_tokens=1000,
            extra_headers={
                "HTTP-Referer": "https://ai-tutor-bd.onrender.com",
                "X-Title": settings.APP_TITLE,
            }
        )
        reply = response.choices[0].message.content
        return ChatResponse(reply=reply, model=settings.MODEL_NAME)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
