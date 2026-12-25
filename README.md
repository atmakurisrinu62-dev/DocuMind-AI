# 🚀 DocuMind AI

### AI-Powered PDF Intelligence Platform | Chat with Your Documents

DocuMind AI is a full-stack AI-powered document question-answering application that allows users to upload PDF documents and interact with their content using natural language.

Built with **React, FastAPI, PostgreSQL, FAISS, Sentence Transformers, and Large Language Models**, the platform combines semantic search and keyword-based retrieval to provide context-aware answers from uploaded documents.

---

## 🖥️ Application Preview

![DocuMind AI Dashboard](screenshots/dashboard.png)

---

## ✨ Key Features

- 🔐 **Secure Authentication** – User registration, login, and JWT-based authorization.
- 📄 **PDF Document Upload** – Upload and process PDF documents.
- 🤖 **AI-Powered Document Chat** – Ask natural-language questions about uploaded documents.
- 🔎 **Hybrid Retrieval** – Combines FAISS semantic search and BM25 keyword search.
- 🧠 **Reciprocal Rank Fusion** – Combines retrieval results using RRF.
- 📚 **Intelligent Text Chunking** – Splits document content into manageable chunks.
- ⚡ **Semantic Embeddings** – Generates vector representations using Sentence Transformers.
- 🔑 **Password Recovery** – OTP-based forgot-password and reset-password workflow.
- 👤 **User-Specific Documents** – Keeps document access scoped to authenticated users.
- 📑 **Document Management** – View, rename, and delete documents.
- 💬 **Interactive Chat Interface** – Ask questions and view relevant source information.
- 🌙 **Modern UI** – Responsive interface with theme support.

---

## 📸 Screenshots

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### PDF Upload
![Upload](screenshots/upload.png)

### Registration
![Register](screenshots/register.png)

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
          React Frontend (Vite)
                   |
              REST API
                   |
                   v
             FastAPI Backend
                   |
          +--------+---------+
          |                  |
          v                  v
    Authentication      PDF Processing
          |                  |
          v                  v
      PostgreSQL       Text Extraction
                             |
                             v
                       Text Chunking
                             |
                             v
                    Sentence Transformers
                             |
                             v
                     Vector Embeddings
                             |
                  +----------+----------+
                  |                     |
                  v                     v
               FAISS                  BM25
           Semantic Search       Keyword Search
                  |                     |
                  +----------+----------+
                             |
                             v
                   Reciprocal Rank Fusion
                             |
                             v
                      Context Retrieval
                             |
                             v
                       Groq LLM
                             |
                             v
                     Generated Answer
                             |
                             v
                      React Frontend
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL, SQLAlchemy |
| Authentication | JWT, Passlib, Bcrypt |
| Embeddings | Sentence Transformers |
| Vector Search | FAISS |
| Keyword Search | BM25 |
| LLM | Groq API |
| PDF Processing | PyMuPDF |
| HTTP Client | Axios |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
DocuMind-AI/
│
├── Backend/
│   ├── app/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── main.py
│   └── requirements.txt
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   │
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── login.png
│   ├── register.png
│   └── upload.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/atmakurisrinu62-dev/DocuMind-AI.git

cd DocuMind-AI
```

### 2. Backend Setup

```bash
cd Backend

python -m venv venv
```

Activate virtual environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

**Linux / macOS**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside the `Backend/` directory.

Configure the following variables using your own credentials:

```env
DATABASE_URL=your_postgresql_connection_string

SECRET_KEY=your_strong_random_secret

GROQ_API_KEY=your_groq_api_key

SMTP_EMAIL=your_email
SMTP_APP_PASSWORD=your_email_app_password
SMTP_SERVER=your_smtp_server
SMTP_PORT=your_smtp_port
```

**Security:** Never commit `.env` files, API keys, passwords, or private credentials to GitHub.

### 4. Start Backend Server

From the `Backend/` directory:

```bash
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install

npm run dev
```

Frontend URL:

`http://localhost:5173`

---

## 🗄️ Database

DocuMind AI uses PostgreSQL for structured application data, including:

- User accounts
- Authentication-related information
- Uploaded document metadata
- Password reset OTP records

FAISS indexes and processed document chunks are stored separately using user-specific storage paths.

---

## 🔍 How RAG Works

1. User uploads a PDF document.
2. The backend extracts text from the PDF.
3. Extracted text is split into smaller chunks.
4. Sentence Transformers generates embeddings.
5. Embeddings are stored in FAISS.
6. BM25 performs keyword-based retrieval.
7. FAISS performs semantic retrieval.
8. Reciprocal Rank Fusion combines the retrieval results.
9. Relevant context is passed to the LLM.
10. The LLM generates an answer based on the retrieved document context.

---

## 🎯 Project Goals

The primary goal of DocuMind AI is to make document understanding easier through AI-powered retrieval and natural-language interaction.

The project demonstrates practical implementation of:

- Full-stack application development
- REST API development
- Authentication and authorization
- PDF processing pipelines
- Vector databases
- Semantic search
- Hybrid RAG architecture
- LLM integration

---

## 👨‍💻 Author

**ATMAKURI VEERA VENKATA BALA SRINU**

GitHub: [@atmakurisrinu62-dev](https://github.com/atmakurisrinu62-dev)

Project Repository: [DocuMind-AI](https://github.com/atmakurisrinu62-dev/DocuMind-AI)

---

## 📄 License

This project is developed for educational and portfolio purposes.