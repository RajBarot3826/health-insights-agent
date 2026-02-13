
import sys
import os
import toml
import pathlib
from types import SimpleNamespace
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Body, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import shutil
import logging

# --- 1. Mock Streamlit (Crucial for importing Agents) ---
try:
    secrets_path = pathlib.Path(".streamlit/secrets.toml")
    if secrets_path.exists():
        secrets = toml.load(secrets_path)
    else:
        secrets = {}
except Exception:
    secrets = {}

class SessionStateMock(dict):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
    
    def __getattr__(self, key):
        try:
            return self[key]
        except KeyError:
            raise AttributeError(key)

    def __setattr__(self, key, value):
        self[key] = value

mock_st = SimpleNamespace()
mock_st.secrets = secrets
mock_st.session_state = SessionStateMock()
# Init session state expected by agents
mock_st.session_state.analysis_count = 0
mock_st.session_state.last_analysis = datetime.now()
mock_st.session_state.analysis_limit = 100
mock_st.session_state.models_used = {}
mock_st.session_state.knowledge_base = {}

mock_st.error = lambda x: print(f"ERROR: {x}")
mock_st.warning = lambda x: print(f"WARNING: {x}")
mock_st.info = lambda x: print(f"INFO: {x}")
mock_st.success = lambda x: print(f"SUCCESS: {x}")

sys.modules["streamlit"] = mock_st

# --- 2. Import Agents ---
# Add src to sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

try:
    from agents.analysis_agent import AnalysisAgent
    from agents.chat_agent import ChatAgent
    from config.prompts import SPECIALIST_PROMPTS
    import pdfplumber
    from utils.pdf_extractor import extract_text_from_pdf
except ImportError as e:
    print(f"Failed to import agents: {e}")
    # continue execution to allow debugging

# --- 3. FastAPI Setup ---
app = FastAPI(title="HIA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Agents
try:
    analysis_agent = AnalysisAgent()
    chat_agent_instance = ChatAgent()
except Exception as e:
    print(f"Error initializing agents: {e}")
    analysis_agent = None
    chat_agent_instance = None

# --- 4. Data Models ---
class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]]
    context: Optional[str] = None

class AnalysisResponse(BaseModel):
    success: bool
    content: Optional[str] = None
    error: Optional[str] = None

# --- 5. Helper Functions ---
def extract_text_from_pdf_bytes(file_bytes):
    import io
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return None

# --- 6. Endpoints ---

@app.get("/")
def read_root():
    return {"status": "ok", "service": "HIA Backend"}

@app.post("/api/analyze")
async def analyze_report(
    file: UploadFile = File(...),
    language: str = Form("English") 
):
    if not analysis_agent:
        raise HTTPException(status_code=503, detail="Analysis agent not initialized")
    
    try:
        # Save uploaded file temporarily
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
            
        # Extract text using pdfplumber
        text, error = extract_text_from_pdf(temp_path)
        
        # Clean up temp file
        os.remove(temp_path)
        
        if error:
            return JSONResponse(status_code=400, content={"success": False, "error": error})
        
        if not text:
            return JSONResponse(status_code=400, content={"success": False, "error": "Could not extract text from PDF"})
            
        # Structure data for agent
        data = {
            "report": text,
            "filename": file.filename
        }
        
        # Get analysis from agent with language
        result = analysis_agent.analyze_report(
            data=data,
            system_prompt=SPECIALIST_PROMPTS["comprehensive_analyst"],
            language=language
        )
        
        # Initialize RAG for this file immediately
        result["searched_text"] = text 
        
        # Ensure content exists for frontend
        if not result.get("success"):
            result["content"] = f"⚠️ Analysis Error: {result.get('error', 'Unknown error occurred.')}"
            
        return result
        
    except Exception as e:
        logging.exception("Analysis failed")
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})

@app.post("/api/chat")
async def chat(request: ChatRequest):
    if not chat_agent_instance:
         raise HTTPException(status_code=503, detail="Chat agent not initialized")
         
    try:
        # Re-initialize vector store if needed (stateless API)
        # In a real app, we'd cache this using session_id
        # For now, we rebuild it if context is provided
        
        vector_store = None
        if request.context:
             vector_store = chat_agent_instance.initialize_vector_store(request.context)
        else:
             vector_store = chat_agent_instance.initialize_vector_store("No context provided")

        response = chat_agent_instance.get_response(
            request.message,
            vector_store,
            request.history
        )
        
        return {"role": "assistant", "content": response}
        
    except Exception as e:
        logging.exception("Chat failed")
        return JSONResponse(status_code=500, content={"error": str(e)})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
