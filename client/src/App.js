import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [headline, setHeadline] = useState("");
  const [result, setResult] = useState(null);

  const checkNews = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/check",
        { headline }
      );

      setResult(res.data);

    } catch (err) {
      alert("Backend is not running!");
    }
  };

  const getClassName = () => {
    if (!result) return "";

    if (result.status === "Likely Reliable")
      return "reliable";

    if (result.status === "Needs Verification")
      return "verify";

    return "suspicious";
  };

  return (
    <div className="container">

      <div className="card">

        <h1 className="title">
          📰 Fake News Detector
        </h1>

        <p className="subtitle">
          Verify news headlines using trusted sources
        </p>

        <textarea
          placeholder="Paste your news headline here..."
          value={headline}
          onChange={(e) =>
            setHeadline(e.target.value)
          }
        />

        <button onClick={checkNews}>
          🔍 Verify News
        </button>

        {result && (

          <div className="result-box">

            <h2 className={getClassName()}>
              {result.status}
            </h2>

            <br />

            {result.articles.map((article, index) => (

              <div
                className="article-card"
                key={index}
              >
                <a
                  href={article.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {article.title}
                </a>
              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default App;