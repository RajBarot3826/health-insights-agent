
import subprocess
import sys
import os
import time
import webbrowser
import threading

def run_backend():
    print("Starting Backend (FastAPI)...")
    try:
        # Run uvicorn directly
        subprocess.run([sys.executable, "-m", "uvicorn", "backend.main:app", "--reload", "--port", "8000"], check=True)
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"Backend failed: {e}")

def run_frontend():
    print("Starting Frontend (Vite)...")
    frontend_dir = os.path.join(os.getcwd(), "frontend")
    
    # Ensure Node is in PATH
    node_path = os.path.join(os.getcwd(), ".node_env", "node-v22.13.1-win-x64")
    env = os.environ.copy()
    env["PATH"] = f"{node_path};{env['PATH']}"
    
    try:
        # Run npm run dev
        # Use shell=True on Windows to resolve npm.cmd
        subprocess.run(["npm", "run", "dev"], cwd=frontend_dir, env=env, shell=True, check=True)
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"Frontend failed: {e}")

def main():
    print("==================================================")
    print("   HIA - Health Insights Agent (Web Mode)")
    print("==================================================")
    
    # Start Backend in a separate thread
    backend_thread = threading.Thread(target=run_backend)
    backend_thread.daemon = True
    backend_thread.start()
    
    # Wait a moment for backend to initialize
    time.sleep(2)
    
    # Open Browser
    print("\nOpening Browser to http://localhost:5173")
    webbrowser.open("http://localhost:5173")
    
    # Run Frontend (Main thread blocks here)
    run_frontend()

if __name__ == "__main__":
    main()
