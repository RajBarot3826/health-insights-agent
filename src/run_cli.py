
import sys
import toml
import os
import pathlib
from types import SimpleNamespace
from datetime import datetime

# --- 1. Load Secrets ---
try:
    secrets_path = pathlib.Path(".streamlit/secrets.toml")
    if secrets_path.exists():
        secrets = toml.load(secrets_path)
    else:
        print("Error: .streamlit/secrets.toml not found.")
        sys.exit(1)
except Exception as e:
    print(f"Error loading secrets: {e}")
    sys.exit(1)

# --- 2. Mock Streamlit ---
# We need to mock streamlit BEFORE importing the agents because they import streamlit at the top level.
mock_st = SimpleNamespace()
mock_st.secrets = secrets
mock_st.session_state = SimpleNamespace()

# Initialize session state variables expected by AnalysisAgent
mock_st.session_state.analysis_count = 0
mock_st.session_state.last_analysis = datetime.now()
mock_st.session_state.analysis_limit = 15
mock_st.session_state.models_used = {}
mock_st.session_state.knowledge_base = {}

# Mock other st functions strictly necessary for imports to work
mock_st.error = lambda x: print(f"ERROR: {x}")
mock_st.warning = lambda x: print(f"WARNING: {x}")
mock_st.info = lambda x: print(f"INFO: {x}")
mock_st.success = lambda x: print(f"SUCCESS: {x}")

# Inject into sys.modules
sys.modules["streamlit"] = mock_st

# --- 3. Import Agents (Now safe) ---
try:
    from agents.analysis_agent import AnalysisAgent
    from agents.chat_agent import ChatAgent
    from config.prompts import SPECIALIST_PROMPTS
    import pdfplumber
except ImportError as e:
    print(f"Import Error: {e}")
    print("Please make sure you are in the root directory (e.g., e:/hia-main)")
    sys.exit(1)

# --- 4. Helper Functions ---

def extract_text_from_pdf(pdf_path):
    print(f"Extracting text from {pdf_path}...")
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return None

def main():
    print("==================================================")
    print("   HIA (Health Insights Agent) - CLI Mode")
    print("==================================================")

    # Initialize Agents
    try:
        analysis_agent = AnalysisAgent()
        chat_agent = ChatAgent()
    except Exception as e:
        print(f"Failed to initialize agents: {e}")
        sys.exit(1)

    while True:
        pdf_path = input("\nEnter path to PDF report (or 'q' to quit): ").strip()
        if pdf_path.lower() == 'q':
            break

        # Remove quotes if user dragged and dropped file
        pdf_path = pdf_path.strip('"').strip("'")

        if not os.path.exists(pdf_path):
            print("File not found. Please try again.")
            continue

        # Extract Text
        report_text = extract_text_from_pdf(pdf_path)
        if not report_text:
            continue

        print("\nAnalyzing report... (this usually takes 10-20 seconds)")
        
        # Prepare data for agent
        data = {"report": report_text}
        
        # Run Analysis
        try:
            result = analysis_agent.analyze_report(
                data=data,
                system_prompt=SPECIALIST_PROMPTS["comprehensive_analyst"]
            )
            
            if result.get("success"):
                print("\n" + "="*50)
                print("ANALYSIS RESULT")
                print("="*50)
                print(result["content"])
                print("="*50)
                
                # Chat Loop
                print("\nYou can now chat about this report. Type 'new' to analyze another file or 'q' to quit.")
                
                # Initialize vector store for RAG
                print("\nProcessing for chat...")
                vector_store = chat_agent.initialize_vector_store(report_text)
                chat_history = []
                
                while True:
                    user_input = input("\nYou: ").strip()
                    if user_input.lower() == 'q':
                        sys.exit(0)
                    if user_input.lower() == 'new':
                        break
                    
                    if not user_input:
                        continue
                        
                    print("Agent: Thinking...")
                    response = chat_agent.get_response(user_input, vector_store, chat_history)
                    print(f"Agent: {response}")
                    
                    # Update local history
                    chat_history.append({"role": "user", "content": user_input})
                    chat_history.append({"role": "assistant", "content": response})
                    
            else:
                print(f"Analysis failed: {result.get('error')}")

        except Exception as e:
            print(f"An error occurred during analysis: {e}")

if __name__ == "__main__":
    main()
