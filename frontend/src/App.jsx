
import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [quote, setQuote] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const requestInProgress = useRef(false);

  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";


const fetchQuote = async () => {
  if (requestInProgress.current) return;

  requestInProgress.current = true;

  try {
    setLoading(true);

    const response = await fetch(`${API}/api/quote`);

    if (!response.ok) {
      throw new Error("Failed to fetch quote");
    }

    const data = await response.json();
    setQuote(data);

  } catch (error) {
    console.error("Quote fetching failed:", error);
  } finally {
    requestInProgress.current = false;
    setLoading(false);
  }
};


  const fetchFavorites = async () => {
    try {
      const response = await fetch(`${API}/api/favorites`);
      const data = await response.json();
      setFavorites(data);
    } catch (error) {
      console.error("Favorites loading failed:", error);
    }
  };

  const saveFavorite = async () => {
    if (!quote) return;

    try {
      await fetch(`${API}/api/favorites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quote),
      });

      fetchFavorites();
    } catch (error) {
      console.error("Saving favorite failed:", error);
    }
  };

  const deleteFavorite = async (id) => {
    try {
      await fetch(`${API}/api/favorites/${id}`, {
        method: "DELETE",
      });

      fetchFavorites();
    } catch (error) {
      console.error("Deleting favorite failed:", error);
    }
  };

  const copyQuote = async () => {
    if (!quote) return;

    await navigator.clipboard.writeText(
      `"${quote.quote}" — ${quote.author}`
    );

    alert("Quote copied successfully!");
  };

  useEffect(() => {
    fetchQuote();
    fetchFavorites();
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h2>Quote<span>Bloom</span></h2>
        <p>Words that inspire your everyday.</p>
      </header>

      <main className="main-content">
        <div className="quote-card">
          <span className="quote-icon">“</span>

          {loading ? (
            <p className="quote-text">Finding inspiration...</p>
          ) : (
            <>
              <p className="quote-text">
                {quote?.quote || "Your next inspiration awaits."}
              </p>
              <p className="quote-author">
                — {quote?.author || "Unknown"}
              </p>
            </>
          )}

          <div className="actions">
          <button
  onClick={() => {
    console.log("NEW QUOTE BUTTON CLICKED");
    fetchQuote();
  }}
  disabled={loading}
>
  ↻ New Quote
</button>

            <button onClick={saveFavorite}>
              ♡ Favorite
            </button>

            <button onClick={copyQuote}>
              Copy Quote
            </button>
          </div>
        </div>

        <section className="favorites-section">
          <h2>Your Favorite Quotes</h2>

          {favorites.length === 0 ? (
            <p className="empty-text">
              Your saved quotes will appear here.
            </p>
          ) : (
            favorites.map((item) => (
              <div className="favorite-item" key={item.id}>
                <div>
                  <p>"{item.quote}"</p>
                  <small>— {item.author}</small>
                </div>

                <button onClick={() => deleteFavorite(item.id)}>
                  ✕
                </button>
              </div>
            ))
          )}
        </section>
      </main>

      <footer>
        Made with love & inspiration.
      </footer>
    </div>
  );
}

export default App;
