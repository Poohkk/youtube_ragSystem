"""
FastAPI backend for YouTube RAG chatbot.
Wraps your existing LangChain pipeline with REST endpoints.

Install dependencies:
    pip install fastapi uvicorn python-dotenv youtube-transcript-api \
                langchain langchain-text-splitters langchain-huggingface \
                langchain-community langchain-groq faiss-cpu

Run:
    uvicorn backend:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os

from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough, RunnableLambda
from langchain_core.output_parsers import StrOutputParser
from langchain_groq import ChatGroq

load_dotenv()

app = FastAPI(title="YouTube RAG API")

# ── Allow requests from your React dev server ──────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Global state (single-session; extend with user sessions as needed) ─────
state: dict = {"chain": None, "video_id": None, "chunk_count": 0}

# ── LLM & Embeddings ───────────────────────────────────────────────────────
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.2,
    api_key=os.getenv("GROQ_API_KEY"),
)
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# ── Helpers ────────────────────────────────────────────────────────────────
def extract_video_id(url: str) -> str:
    if "youtu.be" in url:
        return url.split("/")[-1].split("?")[0]
    elif "youtube.com" in url:
        return url.split("v=")[1].split("&")[0]
    raise ValueError("Invalid YouTube URL")


def build_chain(transcript: str):
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=400)
    chunks = splitter.create_documents([transcript])

    vector_store = FAISS.from_documents(chunks, embeddings)
    retriever = vector_store.as_retriever(search_kwargs={"k": 8})

    prompt = PromptTemplate(
        template="""
You are a helpful assistant.
Answer ONLY from the provided transcript context.
If the context is insufficient, say "I don't know."

Context:
{context}

Question: {question}
""",
        input_variables=["context", "question"],
    )

    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)

    parallel_chain = RunnableParallel({
        "context": retriever | RunnableLambda(format_docs),
        "question": RunnablePassthrough(),
    })

    return parallel_chain | prompt | llm | StrOutputParser(), len(chunks)


# ── Request / Response models ───────────────────────────────────────────────
class LoadRequest(BaseModel):
    url: str

class AskRequest(BaseModel):
    question: str


# ── Endpoints ──────────────────────────────────────────────────────────────
@app.post("/load")
async def load_video(req: LoadRequest):
    """Fetch transcript, build vector store, and cache the RAG chain."""
    try:
        video_id = extract_video_id(req.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        raw = YouTubeTranscriptApi().fetch(video_id, languages=["en"]).to_raw_data()
        transcript = " ".join(chunk["text"] for chunk in raw)
    except TranscriptsDisabled:
        raise HTTPException(status_code=422, detail="No captions available for this video.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcript error: {e}")

    chain, chunk_count = build_chain(transcript)
    state["chain"] = chain
    state["video_id"] = video_id
    state["chunk_count"] = chunk_count

    return {
        "status": "ready",
        "video_id": video_id,
        "chunks": f"~{chunk_count} chunks",
        "model": "llama-3.3-70b-versatile",
    }


@app.post("/ask")
async def ask(req: AskRequest):
    """Answer a question using the cached RAG chain."""
    if state["chain"] is None:
        raise HTTPException(status_code=400, detail="No video loaded. Call /load first.")

    try:
        answer = state["chain"].invoke(req.question)
        return {"answer": answer, "video_id": state["video_id"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/status")
async def status():
    return {
        "loaded": state["chain"] is not None,
        "video_id": state["video_id"],
        "chunks": state["chunk_count"],
    }
