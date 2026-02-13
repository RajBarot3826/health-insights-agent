import pdfplumber
import streamlit as st
from config.app_config import MAX_PDF_PAGES
from utils.validators import validate_pdf_file, validate_pdf_content

def extract_text_from_pdf(pdf_file):
    """
    Extract and validate text from PDF file.
    Returns: (text, error_message)
    """
    try:
        # Validate file first
        # Note: file object might be different in FastAPI vs Streamlit
        # We skip validate_pdf_file here as it expects streamlit UploadedFile attributes
        # and validation should happen before extraction anyway
        
        text = ""
        with pdfplumber.open(pdf_file) as pdf:
            if len(pdf.pages) > MAX_PDF_PAGES:
                return None, f"PDF exceeds maximum page limit of {MAX_PDF_PAGES}"
                
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                     text += extracted + "\n"
        
        if not text.strip():
             return None, "Could not extract text. The PDF might be scanned/image-based. Please upload a structured PDF."

        # Validate extracted content
        is_valid, error = validate_pdf_content(text)
        if not is_valid:
            return None, error
            
        return text, None
        
    except Exception as e:
        return None, f"Error extracting text from PDF: {str(e)}"
