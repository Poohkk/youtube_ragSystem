import { useState, useRef, useCallback } from "react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #faf9f7;
    --surface: #ffffff;
    --panel: #f4f2ee;
    --border: #e8e4de;
    --border2: #d4cfc8;
    --accent: #c84b2f;
    --accent-soft: #fdf0ed;
    --text: #1a1714;
    --muted: #8a847c;
    --muted2: #b5b0a8;
    --success: #2d7a4f;
    --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04);
    --shadow-lg: 0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04);
  }

  html, body { height: 100%; }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  .app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 860px;
    margin: 0 auto;
  }

  /* HEADER */
  .header {
    padding: 20px 24px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .brand { display: flex; align-items: baseline; gap: 6px; }

  .brand-name {
    font-family: 'Instrument Serif', serif;
    font-size: 22px;
    color: var(--text);
    letter-spacing: -0.3px;
  }
  .brand-name em { font-style: italic; color: var(--accent); }

  .brand-tag {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: var(--muted2);
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .model-badge {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: var(--muted);
    background: var(--panel);
    border: 1px solid var(--border);
    padding: 4px 10px;
    border-radius: 100px;
    letter-spacing: 0.5px;
  }

  /* URL BAR */
  .url-section { padding: 16px 24px; flex-shrink: 0; }

  .url-row {
    display: flex;
    gap: 8px;
    align-items: center;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 14px;
    padding: 6px 6px 6px 16px;
    transition: border-color 0.2s, box-shadow 0.2s;
    box-shadow: var(--shadow);
  }
  .url-row:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(200,75,47,0.08), var(--shadow);
  }

  .url-icon { font-size: 14px; flex-shrink: 0; opacity: 0.45; }

  .url-input {
    flex: 1;
    border: none; outline: none;
    background: transparent;
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    color: var(--text);
    min-width: 0;
  }
  .url-input::placeholder { color: var(--muted2); }

  .load-btn {
    padding: 9px 18px;
    background: var(--accent);
    color: white;
    border: none;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: opacity 0.15s, transform 0.15s;
    flex-shrink: 0;
  }
  .load-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-0.5px); }
  .load-btn:active:not(:disabled) { transform: translateY(0); }
  .load-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  /* loaded strip */
  .loaded-strip {
    margin: 0 24px 10px;
    padding: 9px 14px;
    background: #edf7f1;
    border: 1px solid #c3e6d0;
    border-radius: 10px;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    color: var(--success);
    display: flex;
    align-items: center;
    gap: 8px;
    animation: slideDown 0.3s ease;
    flex-shrink: 0;
  }
  @keyframes slideDown { from { opacity:0; transform: translateY(-6px); } to { opacity:1; transform: translateY(0); } }

  .divider { height: 1px; background: var(--border); margin: 0 24px; flex-shrink: 0; }

  /* MESSAGES */
  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    scroll-behavior: smooth;
  }
  .messages::-webkit-scrollbar { width: 4px; }
  .messages::-webkit-scrollbar-track { background: transparent; }
  .messages::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

  /* empty state */
  .empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 40px 20px;
    gap: 12px;
  }

  .empty-title {
    font-family: 'Instrument Serif', serif;
    font-size: 28px;
    color: var(--text);
    letter-spacing: -0.5px;
  }

  .empty-sub {
    font-size: 14px;
    color: var(--muted);
    max-width: 320px;
    line-height: 1.7;
  }

  .suggestions-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 8px;
    width: 100%;
    max-width: 480px;
  }

  .sug-btn {
    padding: 10px 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 12px;
    color: var(--text);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.15s, background 0.15s, color 0.15s;
    line-height: 1.4;
  }
  .sug-btn:hover { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }

  /* message rows */
  .msg-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 20px;
    animation: msgIn 0.25s ease;
  }
  @keyframes msgIn { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform:translateY(0); } }

  .msg-row.user { align-items: flex-end; }
  .msg-row.ai { align-items: flex-start; }

  .msg-label {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: var(--muted2);
    letter-spacing: 0.8px;
    text-transform: uppercase;
    padding: 0 4px;
  }

  .bubble {
    max-width: 78%;
    padding: 13px 17px;
    border-radius: 16px;
    font-size: 14.5px;
    line-height: 1.8;
  }

  .bubble.user {
    background: var(--text);
    color: #faf9f7;
    border-bottom-right-radius: 4px;
  }

  .bubble.ai {
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-bottom-left-radius: 4px;
    box-shadow: var(--shadow);
    white-space: pre-wrap;
  }

  /* typing dots */
  .typing { display: flex; align-items: center; gap: 5px; padding: 4px 2px; }
  .dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--muted2);
    animation: bounce 1.2s ease-in-out infinite;
  }
  .dot:nth-child(2) { animation-delay: 0.15s; }
  .dot:nth-child(3) { animation-delay: 0.3s; }
  @keyframes bounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-5px); } }

  /* streaming cursor */
  .cursor {
    display: inline-block;
    width: 2px; height: 14px;
    background: var(--accent);
    margin-left: 2px;
    vertical-align: middle;
    animation: blink 0.8s step-end infinite;
  }
  @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }

  /* INPUT */
  .input-section { padding: 12px 24px 20px; flex-shrink: 0; }

  .input-row {
    display: flex;
    gap: 8px;
    align-items: flex-end;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 16px;
    padding: 8px 8px 8px 18px;
    box-shadow: var(--shadow-lg);
    transition: border-color 0.2s;
  }
  .input-row:focus-within { border-color: var(--border2); }

  .chat-input {
    flex: 1;
    border: none; outline: none;
    background: transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    color: var(--text);
    resize: none;
    min-height: 24px;
    max-height: 120px;
    line-height: 1.6;
    padding: 4px 0;
  }
  .chat-input::placeholder { color: var(--muted2); }
  .chat-input:disabled { opacity: 0.4; cursor: not-allowed; }

  .send-btn {
    width: 38px; height: 38px;
    border-radius: 10px;
    background: var(--text);
    border: none;
    color: var(--bg);
    font-size: 16px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: opacity 0.15s, transform 0.15s;
    flex-shrink: 0;
  }
  .send-btn:hover:not(:disabled) { opacity: 0.78; transform: scale(1.04); }
  .send-btn:disabled { opacity: 0.22; cursor: not-allowed; }

  .input-hint {
    text-align: center;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: var(--muted2);
    margin-top: 8px;
    letter-spacing: 0.5px;
  }
`;

const SUGGESTIONS = [
  "Summarize this video",
  "What are the main topics?",
  "Any key statistics mentioned?",
  "What conclusions were drawn?",
];

const BACKEND = "http://localhost:8000";

export default function App() {
  const [url, setUrl] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loadedId, setLoadedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const bottomRef = useRef(null);

  const scrollBottom = () => setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

  const extractId = (u) => {
    try {
      if (u.includes("youtu.be")) return u.split("/").pop().split("?")[0];
      return new URL(u).searchParams.get("v") || u.slice(-11);
    } catch { return u.slice(-20); }
  };

  const handleLoad = async () => {
    if (!url.trim() || loading) return;
    setLoading(true);
    setLoaded(false);
    setMessages([]);
    try {
      const res = await fetch(`${BACKEND}/load`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      if (!res.ok) throw new Error("Failed");
      setLoadedId(extractId(url.trim()));
      setLoaded(true);
    } catch {
      setMessages([{ role: "ai", content: "⚠️ Could not load video. Check the URL and make sure the backend is running on localhost:8000.", id: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = useCallback(async (q) => {
    const question = (q || input).trim();
    if (!question || asking || !loaded) return;
    setInput("");
    setAsking(true);

    setMessages(prev => [...prev, { role: "user", content: question, id: Date.now() }]);
    scrollBottom();

    try {
      const res = await fetch(`${BACKEND}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error("API error");

      const contentType = res.headers.get("content-type") || "";

      if (contentType.includes("text/event-stream") || contentType.includes("text/plain")) {
        // Streaming
        const aiId = Date.now() + 1;
        setMessages(prev => [...prev, { role: "ai", content: "", id: aiId, streaming: true }]);
        setAsking(false);
        scrollBottom();

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const raw = decoder.decode(value, { stream: true });
          for (const line of raw.split("\n")) {
            if (line.startsWith("data: ")) {
              const d = line.slice(6);
              if (d !== "[DONE]") accumulated += d;
            }
          }
          if (!accumulated) accumulated += raw;
          const snap = accumulated;
          setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: snap } : m));
          scrollBottom();
        }
        setMessages(prev => prev.map(m => m.id === aiId ? { ...m, streaming: false } : m));
      } else {
        // JSON
        const data = await res.json();
        setMessages(prev => [...prev, { role: "ai", content: data.answer, id: Date.now() + 1 }]);
        setAsking(false);
        scrollBottom();
      }
    } catch {
      setMessages(prev => [...prev, { role: "ai", content: "⚠️ Backend error. Make sure the server is running on localhost:8000.", id: Date.now() + 1 }]);
      setAsking(false);
      scrollBottom();
    }
  }, [input, asking, loaded]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAsk(); }
  };

  const autoResize = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">

        <header className="header">
          <div className="brand">
            <div className="brand-name">Tube<em>RAG</em></div>
            <div className="brand-tag">· AI Q&amp;A</div>
          </div>
          <div className="model-badge">llama-3.3-70b · groq</div>
        </header>

        <div className="url-section">
          <div className="url-row">
            <span className="url-icon">▶</span>
            <input
              className="url-input"
              placeholder="Paste a YouTube URL and press Load"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLoad()}
              disabled={loading}
            />
            <button className="load-btn" onClick={handleLoad} disabled={!url.trim() || loading}>
              {loading ? "Loading…" : "Load"}
            </button>
          </div>
        </div>

        {loaded && (
          <div className="loaded-strip">
            <span>✓</span>
            <span>Ready · <strong>{loadedId}</strong> · Ask anything below</span>
          </div>
        )}

        <div className="divider" />

        <div className="messages">
          {messages.length === 0 && (
            <div className="empty">
              <div className="empty-title">Ask about any YouTube video</div>
              <div className="empty-sub">
                {loaded
                  ? "Video is ready. Type your question or pick a suggestion."
                  : "Paste a YouTube link above and click Load to get started."}
              </div>
              {loaded && (
                <div className="suggestions-grid">
                  {SUGGESTIONS.map((s, i) => (
                    <button key={i} className="sug-btn" onClick={() => handleAsk(s)}>{s}</button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className={`msg-row ${msg.role}`}>
              <div className="msg-label">{msg.role === "user" ? "You" : "TubeRAG"}</div>
              <div className={`bubble ${msg.role}`}>
                {msg.content}
                {msg.streaming && <span className="cursor" />}
              </div>
            </div>
          ))}

          {asking && (
            <div className="msg-row ai">
              <div className="msg-label">TubeRAG</div>
              <div className="bubble ai">
                <div className="typing">
                  <div className="dot" /><div className="dot" /><div className="dot" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="input-section">
          <div className="input-row">
            <textarea
              className="chat-input"
              placeholder={loaded ? "Ask a question about the video…" : "Load a video first…"}
              value={input}
              onChange={e => { setInput(e.target.value); autoResize(e); }}
              onKeyDown={handleKey}
              disabled={!loaded || asking}
              rows={1}
            />
            <button
              className="send-btn"
              onClick={() => handleAsk()}
              disabled={!input.trim() || !loaded || asking}
            >↑</button>
          </div>
          <div className="input-hint">Enter to send · Shift+Enter for new line</div>
        </div>

      </div>
    </>
  );
}
