import React, { useState, useRef, useCallback } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0d1a0f;
    --surface: #111f13;
    --surface2: #162219;
    --border: #2a3d2c;
    --green: #4ade80;
    --green-dim: #22c55e;
    --green-soft: #166534;
    --amber: #fbbf24;
    --red: #f87171;
    --text: #e8f5e9;
    --muted: #6b8f6e;
    --font-display: 'Playfair Display', Georgia, serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    min-height: 100vh;
  }

  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 48px 20px 80px;
    position: relative;
    overflow: hidden;
  }

  .bg-orb {
    position: fixed;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    z-index: 0;
  }
  .bg-orb-1 {
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(74,222,128,0.07) 0%, transparent 70%);
    top: -100px; left: -100px;
  }
  .bg-orb-2 {
    width: 400px; height: 400px;
    background: radial-gradient(circle, rgba(34,197,94,0.05) 0%, transparent 70%);
    bottom: 0; right: -80px;
  }

  .content {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  /* Header */
  .header {
    text-align: center;
    padding: 8px 0 4px;
  }
  .header-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--green);
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.2);
    border-radius: 20px;
    padding: 5px 14px;
    margin-bottom: 18px;
  }
  .header-badge::before {
    content: '';
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--green);
    animation: pulse-dot 2s ease-in-out infinite;
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }

  .title {
    font-family: var(--font-display);
    font-size: 38px;
    font-weight: 600;
    line-height: 1.15;
    color: var(--text);
    margin-bottom: 10px;
  }
  .title em {
    font-style: italic;
    color: var(--green);
  }
  .subtitle {
    font-size: 14px;
    color: var(--muted);
    font-weight: 300;
    line-height: 1.6;
    max-width: 360px;
    margin: 0 auto;
  }

  /* Upload card */
  .upload-card {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 20px;
    overflow: hidden;
    transition: border-color 0.3s;
  }
  .upload-card.drag-over {
    border-color: var(--green);
    background: rgba(74,222,128,0.03);
  }

  .drop-zone {
    padding: 36px 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    transition: background 0.2s;
    position: relative;
  }
  .drop-zone:hover { background: rgba(255,255,255,0.02); }

  .drop-icon {
    width: 56px; height: 56px;
    background: rgba(74,222,128,0.1);
    border: 1.5px solid rgba(74,222,128,0.25);
    border-radius: 16px;
    display: flex; align-items: center; justify-content: center;
    font-size: 24px;
  }
  .drop-text-main {
    font-size: 15px;
    font-weight: 500;
    color: var(--text);
  }
  .drop-text-sub {
    font-size: 12px;
    color: var(--muted);
  }
  .browse-btn {
    color: var(--green);
    text-decoration: underline;
    cursor: pointer;
  }
  input[type="file"] { display: none; }

  /* Preview section */
  .preview-section {
    border-top: 1px solid var(--border);
    display: flex;
    gap: 20px;
    align-items: center;
    padding: 20px 24px;
    animation: fadeUp 0.35s ease;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .preview-thumb {
    width: 72px; height: 72px;
    object-fit: cover;
    border-radius: 12px;
    border: 1.5px solid var(--border);
    flex-shrink: 0;
  }
  .preview-meta {
    flex: 1;
    min-width: 0;
  }
  .preview-name {
    font-size: 13px;
    font-weight: 500;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 4px;
  }
  .preview-size {
    font-size: 11px;
    color: var(--muted);
  }
  .remove-btn {
    background: rgba(248,113,113,0.1);
    border: 1px solid rgba(248,113,113,0.2);
    color: var(--red);
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 12px;
    font-family: var(--font-body);
    cursor: pointer;
    transition: background 0.2s;
    flex-shrink: 0;
  }
  .remove-btn:hover { background: rgba(248,113,113,0.2); }

  /* Predict button */
  .predict-btn {
    width: 100%;
    padding: 16px;
    background: linear-gradient(135deg, #22c55e, #16a34a);
    border: none;
    border-radius: 14px;
    font-family: var(--font-body);
    font-size: 16px;
    font-weight: 500;
    color: #0a1a0c;
    cursor: pointer;
    transition: all 0.25s;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    letter-spacing: 0.3px;
  }
  .predict-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 30px rgba(74,222,128,0.25);
  }
  .predict-btn:active:not(:disabled) { transform: translateY(0); }
  .predict-btn:disabled {
    background: linear-gradient(135deg, #166534, #14532d);
    color: rgba(10,26,12,0.6);
    cursor: not-allowed;
  }
  .predict-btn .spinner {
    width: 18px; height: 18px;
    border: 2px solid rgba(10,26,12,0.3);
    border-top-color: #0a1a0c;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Result card */
  .result-card {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 20px;
    overflow: hidden;
    animation: fadeUp 0.4s ease;
  }
  .result-header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .result-header-label {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--muted);
  }
  .status-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .dot-healthy { background: var(--green); box-shadow: 0 0 8px rgba(74,222,128,0.6); }
  .dot-disease { background: var(--amber); box-shadow: 0 0 8px rgba(251,191,36,0.6); }
  .dot-critical { background: var(--red); box-shadow: 0 0 8px rgba(248,113,113,0.6); }

  .result-body { padding: 24px; }

  .disease-name {
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 6px;
    line-height: 1.2;
  }
  .disease-category {
    font-size: 12px;
    color: var(--muted);
    margin-bottom: 24px;
    font-weight: 300;
  }

  /* Confidence bar */
  .confidence-section { margin-top: 4px; }
  .confidence-label-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 10px;
  }
  .conf-label {
    font-size: 12px;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: 500;
  }
  .conf-value {
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 600;
  }
  .conf-high { color: var(--green); }
  .conf-mid  { color: var(--amber); }
  .conf-low  { color: var(--red); }

  .bar-track {
    height: 6px;
    background: var(--border);
    border-radius: 99px;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 99px;
    transition: width 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .bar-high { background: linear-gradient(90deg, #16a34a, #4ade80); }
  .bar-mid  { background: linear-gradient(90deg, #b45309, #fbbf24); }
  .bar-low  { background: linear-gradient(90deg, #b91c1c, #f87171); }

  .confidence-note {
    font-size: 11px;
    color: var(--muted);
    margin-top: 10px;
    line-height: 1.5;
  }

  /* Error state */
  .error-card {
    background: rgba(248,113,113,0.06);
    border: 1.5px solid rgba(248,113,113,0.2);
    border-radius: 16px;
    padding: 20px 24px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
    animation: fadeUp 0.35s ease;
  }
  .error-icon { font-size: 20px; flex-shrink: 0; margin-top: 1px; }
  .error-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--red);
    margin-bottom: 4px;
  }
  .error-text { font-size: 12px; color: var(--muted); line-height: 1.6; }

  /* Footer */
  .footer {
    text-align: center;
    font-size: 11px;
    color: #3d5e3f;
    margin-top: 8px;
    letter-spacing: 0.5px;
  }
`;

function getConfidenceClass(conf) {
  if (conf >= 75) return "high";
  if (conf >= 50) return "mid";
  return "low";
}

function parseResult(raw) {
  // Try to extract confidence if server sends e.g. "Tomato Blight (87.4%)"
  const match = typeof raw === "string" && raw.match(/^(.*?)\s*\((\d+(?:\.\d+)?)%\)\s*$/);
  if (match) return { label: match[1].trim(), confidence: parseFloat(match[2]) };
  return { label: raw, confidence: null };
}

function StatusDot({ level }) {
  const cls = level === "high" ? "dot-healthy" : level === "mid" ? "dot-disease" : "dot-critical";
  return <span className={`status-dot ${cls}`} />;
}

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null); // { label, confidence }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [drag, setDrag] = useState(false);
  const [barWidth, setBarWidth] = useState(0);
  const [remedies, setRemedies] = useState([]);
  const [top3, setTop3] = useState([]);
  const inputRef = useRef();

  const handleFile = useCallback((f) => {
    if (!f || !f.type.startsWith("image/")) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
    setBarWidth(0);
  }, []);

  const handleChange = (e) => handleFile(e.target.files[0]);
  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  };
  const handleDragOver = (e) => { e.preventDefault(); setDrag(true); };
  const handleDragLeave = () => setDrag(false);

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setBarWidth(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const predict = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setBarWidth(0);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        body: formData,
        mode: "cors",
      });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      if (!data.prediction) throw new Error("No prediction returned");
      const parsed = parseResult(data.prediction);
      // If server sends confidence separately
      if (data.confidence != null && parsed.confidence == null) {
        parsed.confidence = Math.round(data.confidence * (data.confidence > 1 ? 1 : 100));
      }
      setResult(parsed);
      setRemedies(data.remedies || []);
      setTop3(data.top3 || []);
      // animate bar
      setTimeout(() => setBarWidth(parsed.confidence ?? 90), 100);
    } catch (err) {
      setError(err.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  const conf = result?.confidence;
  const confLevel = conf != null ? getConfidenceClass(conf) : "high";

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />

        <div className="content">
          {/* Header */}
          <div className="header">
            <div className="header-badge">AI Vision · Plant Health</div>
            <h1 className="title">Diagnose your<br /><em>plant's condition</em></h1>
            <p className="subtitle">
              Upload a clear photo of a leaf and get an instant AI-powered disease diagnosis.
            </p>
          </div>

          {/* Upload card */}
          <div className={`upload-card ${drag ? "drag-over" : ""}`}>
            <div
              className="drop-zone"
              onClick={() => !file && inputRef.current.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} />
              {!file ? (
                <>
                  <div className="drop-icon">🌿</div>
                  <div>
                    <div className="drop-text-main">
                      Drop your leaf image here
                    </div>
                    <div className="drop-text-sub" style={{ marginTop: 4 }}>
                      or <span className="browse-btn" onClick={() => inputRef.current.click()}>browse files</span> · JPG, PNG up to 10MB
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ opacity: 0.4, fontSize: 13, color: "var(--muted)" }}>
                  Click to replace image
                </div>
              )}
            </div>

            {file && preview && (
              <div className="preview-section">
                <img src={preview} alt="preview" className="preview-thumb" />
                <div className="preview-meta">
                  <div className="preview-name">{file.name}</div>
                  <div className="preview-size">{(file.size / 1024).toFixed(1)} KB</div>
                </div>
                <button className="remove-btn" onClick={removeFile}>Remove</button>
              </div>
            )}
          </div>

          {/* Predict button */}
          <button
            className="predict-btn"
            onClick={predict}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <div className="spinner" />
                Analyzing leaf...
              </>
            ) : (
              <>
                <span>🔬</span> Run Diagnosis
              </>
            )}
          </button>

          {/* Error */}
          {error && (
            <div className="error-card">
              <div className="error-icon">⚠️</div>
              <div>
                <div className="error-title">Connection Failed</div>
                <div className="error-text">
                  {error}. Make sure your backend is running at{" "}
                  <code style={{ color: "var(--red)", fontSize: 11 }}>localhost:8000</code>{" "}
                  and CORS is configured correctly.
                </div>
              </div>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="result-card">
              <div className="result-header">
                <StatusDot level={confLevel} />
                <span className="result-header-label">Diagnosis Complete</span>
              </div>
              <div className="result-body">
                <div className="disease-name">{result.label}</div>
                <div className="disease-category">Detected via computer vision analysis</div>

                {conf != null && (
                  <div className="confidence-section">
                    <div className="confidence-label-row">
                      <span className="conf-label">Confidence</span>
                      <span className={`conf-value conf-${confLevel}`}>{conf.toFixed(1)}%</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill bar-${confLevel}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <div className="confidence-note">
                      {confLevel === "high" && "High confidence — result is reliable for this image."}
                      {confLevel === "mid" && "Moderate confidence — consider verifying with a clearer image."}
                      {confLevel === "low" && "Low confidence — try a better-lit, closer photo of the leaf."}
                    </div>
                  </div>
                )}
                {remedies.length > 0 && (
  <div style={{ marginTop: "24px" }}>
    <div className="conf-label" style={{ marginBottom: "10px" }}>
      Treatment
    </div>
    <ul style={{ paddingLeft: "18px", lineHeight: "1.8" }}>
      {remedies.map((item, index) => (
        <li key={index} style={{ fontSize: "14px" }}>
          🌿 {item}
        </li>
      ))}
    </ul>
  </div>
)}
{top3.length > 0 && (
  <div style={{ marginTop: "24px" }}>
    <div className="conf-label" style={{ marginBottom: "10px" }}>
      Other Possible Diseases
    </div>

    {top3.map((item, index) => (
      <div key={index} style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: "13px",
        padding: "6px 0",
        borderBottom: "1px solid var(--border)"
      }}>
        <span>{item.label}</span>
        <span style={{ color: "var(--muted)" }}>{item.confidence}%</span>
      </div>
    ))}
  </div>
)}
              </div>
            </div>
          )}

          <div className="footer">Powered by AI · Results are indicative, not medical advice</div>
          <div className="footer">Built by Abhijit Singh Tilawat</div>
        </div>
      </div>
    </>
  );
}