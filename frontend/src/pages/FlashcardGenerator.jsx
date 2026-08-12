import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Flashcard from "../components/Flashcard";
import Modal from "../components/Modal";
import { 
  FaClone, 
  FaPlusCircle, 
  FaFilter, 
  FaChevronLeft, 
  FaChevronRight, 
  FaBookOpen,
  FaFilePdf
} from "react-icons/fa";

const FlashcardGenerator = () => {
  const [searchParams] = useSearchParams();
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdfId, setSelectedPdfId] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [cardCount, setCardCount] = useState(5);

  // Deck Control
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [filterMode, setFilterMode] = useState("all"); // all, unlearned, learned

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [savingCard, setSavingCard] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [pdfsRes, cardsRes] = await Promise.all([
        api.get("/api/pdfs/"),
        api.get("/api/flashcards/")
      ]);

      setPdfs(pdfsRes.data);
      setFlashcards(cardsRes.data);

      const queryPdfId = searchParams.get("pdf_id");
      if (queryPdfId) {
        setSelectedPdfId(queryPdfId);
      } else if (pdfsRes.data.length > 0) {
        setSelectedPdfId(pdfsRes.data[0].id.toString());
      }
    } catch (err) {
      console.error("Error fetching flashcard listings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCards = async () => {
    if (!selectedPdfId) return;

    setGenerating(true);
    try {
      const res = await api.post("/api/flashcards/generate", {
        pdf_id: parseInt(selectedPdfId),
        count: cardCount
      });
      setFlashcards((prev) => [...res.data, ...prev]);
      setCurrentCardIdx(0);
      alert(`AI successfully generated ${res.data.length} flashcards!`);
    } catch (err) {
      console.error("Failed to generate flashcards:", err);
      alert(err.response?.data?.detail || "AI flashcard generation failed. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleLearned = async (cardId, newStatus) => {
    try {
      const res = await api.put(`/api/flashcards/${cardId}/learned`, {
        learned: newStatus
      });
      setFlashcards((prev) => 
        prev.map((c) => (c.id === cardId ? res.data : c))
      );
    } catch (err) {
      console.error("Error toggling learned status:", err);
    }
  };

  const handleDeleteCard = async (cardId) => {
    if (!window.confirm("Are you sure you want to delete this flashcard?")) return;

    try {
      await api.delete(`/api/flashcards/${cardId}`);
      setFlashcards((prev) => prev.filter((c) => c.id !== cardId));
      if (currentCardIdx >= Math.max(1, flashcards.length - 1)) {
        setCurrentCardIdx(Math.max(0, flashcards.length - 2));
      }
    } catch (err) {
      console.error("Error deleting flashcard:", err);
    }
  };

  const handleCreateManualCard = async (e) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) {
      alert("Please complete both sides of the card.");
      return;
    }

    setSavingCard(true);
    try {
      const payload = {
        front: newFront.trim(),
        back: newBack.trim()
      };
      if (selectedPdfId) {
        payload.pdf_id = parseInt(selectedPdfId);
      }

      const res = await api.post("/api/flashcards/", payload);
      setFlashcards((prev) => [res.data, ...prev]);
      setNewFront("");
      setNewBack("");
      setIsModalOpen(false);
      setCurrentCardIdx(0);
    } catch (err) {
      console.error("Error saving manual card:", err);
    } finally {
      setSavingCard(false);
    }
  };

  // Filter cards based on tab selection
  const filteredCards = flashcards.filter((card) => {
    if (filterMode === "unlearned") return !card.learned;
    if (filterMode === "learned") return card.learned;
    return true;
  });

  const activeCard = filteredCards[currentCardIdx];

  const handleNext = () => {
    if (currentCardIdx < filteredCards.length - 1) {
      setCurrentCardIdx(currentCardIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentCardIdx > 0) {
      setCurrentCardIdx(currentCardIdx - 1);
    }
  };

  if (loading) return <LoadingSpinner message="Gathering flashcards..." />;

  return (
    <div style={styles.container} className="page-transition">
      {/* Left side: Deck Workspace */}
      <div style={styles.workspace}>
        {generating && <LoadingSpinner message="FastAPI backend is extracting concepts using Google Gemini..." />}

        {!generating && filteredCards.length > 0 && activeCard && (
          <div style={styles.deckContainer}>
            {/* Active Card Index & Filter controls */}
            <div style={styles.deckControls}>
              <span style={styles.cardCounter}>
                Card {currentCardIdx + 1} of {filteredCards.length}
              </span>
              
              <div style={styles.filterGroup}>
                <FaFilter style={styles.filterIcon} />
                <select
                  value={filterMode}
                  onChange={(e) => {
                    setFilterMode(e.target.value);
                    setCurrentCardIdx(0);
                  }}
                  style={styles.filterSelect}
                >
                  <option value="all">All Flashcards</option>
                  <option value="unlearned">Unlearned Cards</option>
                  <option value="learned">Learned Cards</option>
                </select>
              </div>
            </div>

            {/* Flashcard Item Component */}
            <Flashcard
              front={activeCard.front}
              back={activeCard.back}
              learned={activeCard.learned}
              onToggleLearned={(status) => handleToggleLearned(activeCard.id, status)}
              onDelete={() => handleDeleteCard(activeCard.id)}
            />

            {/* Deck Navigation Buttons */}
            <div style={styles.navigationRow}>
              <button
                onClick={handlePrev}
                className="btn btn-secondary"
                disabled={currentCardIdx === 0}
                style={{ ...styles.navBtn, opacity: currentCardIdx === 0 ? 0.4 : 1 }}
              >
                <FaChevronLeft /> Previous Card
              </button>
              
              <button
                onClick={handleNext}
                className="btn btn-secondary"
                disabled={currentCardIdx === filteredCards.length - 1}
                style={{ ...styles.navBtn, opacity: currentCardIdx === filteredCards.length - 1 ? 0.4 : 1 }}
              >
                Next Card <FaChevronRight />
              </button>
            </div>
          </div>
        )}

        {!generating && filteredCards.length === 0 && (
          <div className="glass-card" style={styles.emptyDeck}>
            <FaClone style={styles.emptyDeckIcon} />
            <h3>No Flashcards Available</h3>
            <p>
              {filterMode === "all" 
                ? "No flashcards found. Create a manual card or select a PDF below to generate a deck automatically using Gemini!"
                : `No cards match your filter: "${filterMode}".`}
            </p>
          </div>
        )}
      </div>

      {/* Right side: Configuration & Generation Hub */}
      <div className="glass-card" style={styles.controlPanel}>
        <div style={styles.panelHeaderWrapper}>
          <FaClone style={styles.panelHeaderIcon} />
          <h3 style={styles.panelTitle}>Flashcard Workspace</h3>
        </div>
        
        <p style={styles.panelDesc}>
          Extract learning cards automatically from your uploaded notes or write manual ones for review.
        </p>

        {/* AI Generation Box */}
        <div style={styles.optionsBlock}>
          <h4 style={styles.blockTitle}>Extract from Document</h4>
          
          <div className="form-group">
            <label className="form-label" htmlFor="pdf-select">Select PDF Notes</label>
            <select
              id="pdf-select"
              className="form-input"
              value={selectedPdfId}
              onChange={(e) => setSelectedPdfId(e.target.value)}
              style={styles.selectInput}
            >
              {pdfs.length > 0 ? (
                pdfs.map(pdf => (
                  <option key={pdf.id} value={pdf.id}>{pdf.file_name}</option>
                ))
              ) : (
                <option value="">No notes uploaded yet</option>
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Card Count: {cardCount}</label>
            <select
              className="form-input"
              value={cardCount}
              onChange={(e) => setCardCount(parseInt(e.target.value))}
              style={styles.selectInput}
            >
              <option value="3">3 Cards</option>
              <option value="5">5 Cards</option>
              <option value="7">7 Cards</option>
              <option value="10">10 Cards</option>
            </select>
          </div>

          <button
            onClick={handleGenerateCards}
            className="btn btn-primary"
            style={styles.actionBtn}
            disabled={pdfs.length === 0 || generating}
          >
            Generate AI Flashcards
          </button>
        </div>

        {/* Manual Addition Box */}
        <div style={styles.optionsBlock}>
          <h4 style={styles.blockTitle}>Manual Addition</h4>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-secondary"
            style={styles.actionBtn}
          >
            <FaPlusCircle /> Add Manual Flashcard
          </button>
        </div>
      </div>

      {/* Manual Card Creation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Custom Flashcard"
      >
        <form onSubmit={handleCreateManualCard} style={styles.modalForm}>
          <div className="form-group">
            <label className="form-label" htmlFor="card-front">Front Side (Question / Concept)</label>
            <textarea
              id="card-front"
              rows="3"
              placeholder="e.g. What is the Bias-Variance tradeoff?"
              className="form-input"
              style={styles.textarea}
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
              disabled={savingCard}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="card-back">Back Side (Answer / Explanation)</label>
            <textarea
              id="card-back"
              rows="4"
              placeholder="e.g. Simple models have high bias; complex models have high variance. You must find the balance that minimizes total error."
              className="form-input"
              style={styles.textarea}
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
              disabled={savingCard}
              required
            />
          </div>

          <div style={styles.modalActions}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={savingCard}
            >
              Cancel
            </button>
            
            <button
              type="submit"
              className={`btn btn-primary ${savingCard ? "btn-disabled" : ""}`}
              disabled={savingCard}
            >
              {savingCard ? "Saving Card..." : "Create Card"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const styles = {
  container: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "28px",
    minHeight: "calc(100vh - 120px)",
  },
  workspace: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  deckContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  deckControls: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  cardCounter: {
    fontSize: "0.95rem",
    fontWeight: "700",
    color: "var(--text-main)",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  filterIcon: {
    color: "var(--text-muted)",
    fontSize: "0.85rem",
  },
  filterSelect: {
    background: "rgba(0,0,0,0.15)",
    border: "1px solid var(--border-glass)",
    color: "var(--text-main)",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.85rem",
    fontWeight: "600",
    cursor: "pointer",
    outline: "none",
  },
  navigationRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    marginTop: "12px",
  },
  navBtn: {
    flex: 1,
    padding: "14px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  emptyDeck: {
    padding: "60px 40px",
    textAlign: "center",
    color: "var(--text-muted)",
    transform: "none",
  },
  emptyDeckIcon: {
    fontSize: "3.5rem",
    color: "var(--primary)",
    opacity: 0.6,
    marginBottom: "16px",
  },
  controlPanel: {
    padding: "28px",
    height: "fit-content",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    textAlign: "left",
    transform: "none",
  },
  panelHeaderWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
  },
  panelHeaderIcon: {
    color: "var(--primary)",
    fontSize: "1.1rem",
  },
  panelTitle: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: "700",
  },
  panelDesc: {
    fontSize: "0.88rem",
    color: "var(--text-muted)",
    lineHeight: "1.5",
    margin: 0,
  },
  optionsBlock: {
    borderTop: "1px solid var(--border-glass)",
    paddingTop: "20px",
  },
  blockTitle: {
    fontSize: "0.92rem",
    fontWeight: "700",
    color: "var(--text-main)",
    marginBottom: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  selectInput: {
    width: "100%",
    background: "rgba(0,0,0,0.15)",
    cursor: "pointer",
  },
  actionBtn: {
    width: "100%",
    padding: "12px",
    marginTop: "8px",
  },
  modalForm: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  textarea: {
    width: "100%",
    resize: "vertical",
    fontFamily: "inherit",
    background: "rgba(0,0,0,0.15)",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "20px",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveDeckLayout = (mq) => {
    if (mq.matches) {
      styles.container.gridTemplateColumns = "1fr";
    } else {
      styles.container.gridTemplateColumns = "2fr 1fr";
    }
  };
  mediaQuery.addListener(applyResponsiveDeckLayout);
  applyResponsiveDeckLayout(mediaQuery);
}

export default FlashcardGenerator;
