# 🩺 HIA (Health Insights Agent)

**AI Agent to analyze blood reports and provide detailed health insights in English, Hindi, and Gujarati.**

![HIA Banner](https://raw.githubusercontent.com/harshhh28/hia/main/public/HIA_demo.gif)

## 🌟 Overview

Health Insights Agent (HIA) is a next-generation medical analysis tool designed to bridge the gap between complex lab reports and patient understanding. It uses advanced AI to read PDF reports and explain them in clear, simple language.

**Developed by: Gyanmanjari Innovative University**

## 🚀 Key Features

-   **Multi-Language Support:** Instant analysis in **English, Hindi, and Gujarati**.
-   **Intelligent Analysis:** Identifies critical biomarkers and flags high-risk values.
-   **Unified Chat Interface:** Interactive "ChatGPT-style" dashboard for follow-up questions.
-   **Secure & Private:** Built with privacy-first architecture using Supabase RLS.
-   **Modern UI:** Beautiful, glassmorphic design with smooth animations.

## 🛠️ Tech Stack

-   **Frontend:** React, Vite, Tailwind CSS, Framer Motion
-   **Backend:** FastAPI, Python 3.14
-   **AI Core:** Groq (Llama 3), LangChain
-   **Database & Auth:** Supabase
-   **PDF Processing:** PDFPlumber

## 📦 Installation

### Prerequisites
-   Node.js (LTS)
-   Python 3.10+
-   Supabase Account & Groq API Key

### 1. clone the repository
```bash
git clone https://github.com/your-username/hia.git
cd hia
```

### 2. Backend Setup
```bash
pip install -r requirements.txt
python src/run_web.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Copyright (c) 2026 Gyanmanjari Innovative University
