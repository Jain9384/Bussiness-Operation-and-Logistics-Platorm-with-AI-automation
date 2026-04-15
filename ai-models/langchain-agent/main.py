from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langdetect import detect
from deep_translator import GoogleTranslator
from agent import generate_business_response
from db_loader import build_index
import logging
import asyncio
from fastapi import BackgroundTasks

app = FastAPI(title="Multi-Language AI Assistant API")
logging.basicConfig(level=logging.INFO)

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    detected_language: str
    response: str

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    try:
        user_query = req.question.strip()
        if not user_query:
            raise ValueError("Query cannot be empty")

        # 1. Detect Language
        try:
            detected_lang = detect(user_query)
        except Exception:
            detected_lang = 'en'
            
        logging.info(f"Detected language: {detected_lang}")

        # 2. Translate to English if needed
        english_query = user_query
        if detected_lang != 'en':
            try:
                english_query = GoogleTranslator(source=detected_lang, target='en').translate(user_query)
                logging.info(f"Translated to English: {english_query}")
            except Exception as e:
                logging.error(f"Translation to English failed: {e}")
                # fallback to original if translation fails
                english_query = user_query

        # 3. AI Processing (RAG)
        ai_english_response = generate_business_response(english_query)
        
        # 4. Anti-Hallucination Fallback
        if not ai_english_response or "Data not available in the system" in ai_english_response:
            final_response = "Data not available in the system."
        else:
            final_response = ai_english_response

        # 5. Translate back to original language if needed
        if detected_lang != 'en':
            try:
                # Do not translate the exact format markers incorrectly
                final_response = GoogleTranslator(source='en', target=detected_lang).translate(final_response)
            except Exception as e:
                logging.error(f"Translation to {detected_lang} failed: {e}")
                pass # keep english if fails

        return ChatResponse(
            detected_language=detected_lang,
            response=final_response
        )

    except Exception as e:
        logging.error(f"Error in /chat endpoint: {str(e)}")
        # If AI fails entirely, return the fail-safe
        return ChatResponse(detected_language="en", response="Data not available in the system.")

@app.post("/sync")
async def sync_vector_db(background_tasks: BackgroundTasks):
    """
    Triggers a background reload of the PostgreSQL data into the FAISS index.
    Called by Node.js backend whenever important data changes.
    """
    try:
        background_tasks.add_task(build_index)
        logging.info("Vector DB Sync task added to background.")
        return {"success": True, "message": "Vector DB sync initiated."}
    except Exception as e:
        logging.error(f"Failed to initiate sync: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
