import { useState, useEffect } from "react";

function App() {
  const [cards, setCards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState(0);
  const [didnt, setDidnt] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/cards")
      .then((res) => res.json())
      .then((data) => {
        setCards(data);
        setLoading(false);
      });
  }, []);

  function flipCard() {
    setFlipped(!flipped);
  }

  function answer(wasKnew) {
    if (wasKnew) setKnew(knew + 1);
    else setDidnt(didnt + 1);

    fetch("http://127.0.0.1:8000/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        card_id: cards[current].id,
        knew: wasKnew,
      }),
    });

    if (current + 1 >= cards.length) {
      setDone(true);
    } else {
      setCurrent(current + 1);
      setFlipped(false);
    }
  }

  function restart() {
    setCurrent(0);
    setFlipped(false);
    setKnew(0);
    setDidnt(0);
    setDone(false);
  }

  if (loading) return <p style={styles.loading}>Loading cards...</p>;

  if (done) return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.word}>Round complete!</h2>
        <p style={styles.translation}>
          You knew {knew} out of {cards.length} cards.
        </p>
        <button style={styles.btn} onClick={restart}>Start over</button>
      </div>
    </div>
  );

  const card = cards[current];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Vocabulary</h1>
        <p style={styles.subtitle}>Card {current + 1} of {cards.length}</p>
      </div>

      <div style={styles.stats}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Learned</span>
          <span style={{ ...styles.statValue, color: "#0F6E56" }}>{knew}</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Review</span>
          <span style={{ ...styles.statValue, color: "#993C1D" }}>{didnt}</span>
        </div>
      </div>

      <div style={styles.card} onClick={flipCard}>
        {!flipped ? (
          <>
            <p style={styles.tag}>English</p>
            <h2 style={styles.word}>{card.word}</h2>
            <p style={styles.phonetic}>{card.phonetic}</p>
            <p style={styles.hint}>Click to reveal</p>
          </>
        ) : (
          <>
            <p style={styles.tag}>Spanish</p>
            <h2 style={styles.word}>{card.translation}</h2>
            <p style={styles.phonetic}>{card.example}</p>
          </>
        )}
      </div>

      {flipped && (
        <div style={styles.actions}>
          <button
            style={{ ...styles.btn, color: "#993C1D", borderColor: "#F0997B" }}
            onClick={() => answer(false)}
          >
            Review again
          </button>
          <button
            style={{ ...styles.btn, color: "#0F6E56", borderColor: "#5DCAA5" }}
            onClick={() => answer(true)}
          >
            I knew it
          </button>
        </div>
      )}

      {!flipped && (
        <button style={styles.btn} onClick={flipCard}>Flip card</button>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "560px",
    margin: "0 auto",
    padding: "2rem 1.5rem",
    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
  },
  header: { marginBottom: "1.5rem" },
  title: { fontSize: "22px", fontWeight: "500", margin: "0 0 4px" },
  subtitle: { fontSize: "14px", color: "#888", margin: 0 },
  stats: { display: "flex", gap: "12px", marginBottom: "1.5rem" },
  stat: {
    flex: 1, background: "#f5f5f5", borderRadius: "8px",
    padding: "12px", display: "flex", flexDirection: "column", gap: "4px",
  },
  statLabel: { fontSize: "12px", color: "#aaa" },
  statValue: { fontSize: "20px", fontWeight: "500" },
  card: {
    border: "0.5px solid #e0e0e0", borderRadius: "12px",
    padding: "2rem", minHeight: "180px", cursor: "pointer",
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    marginBottom: "1.5rem", background: "#fff",
  },
  tag: { fontSize: "11px", color: "#bbb", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 12px" },
  word: { fontSize: "28px", fontWeight: "500", margin: "0 0 8px", color: "#1a1a1a" },
  phonetic: { fontSize: "14px", color: "#888", margin: 0, textAlign: "center" },
  hint: { fontSize: "12px", color: "#ccc", marginTop: "1rem" },
  actions: { display: "flex", gap: "10px", marginBottom: "1rem" },
  btn: {
    flex: 1, padding: "10px", borderRadius: "8px", fontSize: "14px",
    fontWeight: "500", cursor: "pointer", border: "0.5px solid #e0e0e0",
    background: "#fff", color: "#333",
  },
  loading: { textAlign: "center", marginTop: "4rem", color: "#888" },
};

export default App;