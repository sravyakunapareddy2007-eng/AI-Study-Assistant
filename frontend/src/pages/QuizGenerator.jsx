import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { 
  FaQuestionCircle, 
  FaChevronRight, 
  FaCalendarAlt, 
  FaAward, 
  FaCheck, 
  FaTimes, 
  FaBookOpen, 
  FaRedo
} from "react-icons/fa";

const QuizGenerator = () => {
  const [searchParams] = useSearchParams();
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdfId, setSelectedPdfId] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Quiz State
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [takingQuiz, setTakingQuiz] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { questionIdx: answerString }
  
  // Results State
  const [quizResult, setQuizResult] = useState(null); // { score, total, saved }
  const [showExplanation, setShowExplanation] = useState(false);

  // History Review State
  const [reviewQuiz, setReviewQuiz] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [pdfsRes, historyRes] = await Promise.all([
        api.get("/api/pdfs/"),
        api.get("/api/quizzes/history")
      ]);

      setPdfs(pdfsRes.data);
      setHistory(historyRes.data);

      // Check for query param pdf_id
      const queryPdfId = searchParams.get("pdf_id");
      if (queryPdfId) {
        setSelectedPdfId(queryPdfId);
      } else if (pdfsRes.data.length > 0) {
        setSelectedPdfId(pdfsRes.data[0].id.toString());
      }
    } catch (err) {
      console.error("Error fetching quiz dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedPdfId) return;

    setGenerating(true);
    setQuizQuestions([]);
    setUserAnswers({});
    setQuizResult(null);
    setShowExplanation(false);

    try {
      const res = await api.post("/api/quizzes/generate", {
        pdf_id: parseInt(selectedPdfId),
        count: questionCount
      });
      setQuizQuestions(res.data);
      setTakingQuiz(true);
      setCurrentIdx(0);
    } catch (err) {
      console.error("Error generating quiz:", err);
      alert(err.response?.data?.detail || "AI Quiz generation failed. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (option) => {
    setUserAnswers({
      ...userAnswers,
      [currentIdx]: option
    });
  };

  const handleNextQuestion = () => {
    if (currentIdx < quizQuestions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    // Score calculations
    let scoreCount = 0;
    const questionsLog = quizQuestions.map((q, idx) => {
      const isCorrect = userAnswers[idx] === q.correct_answer;
      if (isCorrect) scoreCount++;
      return {
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        user_answer: userAnswers[idx] || "Unanswered",
        explanation: q.explanation
      };
    });

    const resultData = {
      pdf_id: parseInt(selectedPdfId),
      score: scoreCount,
      total_questions: quizQuestions.length,
      questions_data: questionsLog
    };

    setTakingQuiz(false);
    setQuizResult({
      score: scoreCount,
      total: quizQuestions.length,
      questions: questionsLog
    });

    // Save to Database automatically
    try {
      const res = await api.post("/api/quizzes/save", resultData);
      setHistory(prev => [res.data, ...prev]);
    } catch (err) {
      console.error("Failed to save quiz attempt:", err);
    }
  };

  const handleRetakeQuiz = () => {
    setUserAnswers({});
    setQuizResult(null);
    setTakingQuiz(true);
    setCurrentIdx(0);
  };

  const handleCloseReview = () => {
    setReviewQuiz(null);
  };

  if (loading) return <LoadingSpinner message="Gathering quiz history..." />;

  return (
    <div style={styles.container} className="page-transition">
      {/* Left side: Quiz Configuration or Active Quiz */}
      <div className="glass-card" style={styles.quizWorkspace}>
        {generating && <LoadingSpinner message="FastAPI backend is generating questions using Google Gemini..." />}

        {/* 1. QUIZ SETTING SETUP */}
        {!takingQuiz && !quizResult && !generating && (
          <div style={styles.setupView}>
            <div style={styles.sectionHeaderWrapper}>
              <FaQuestionCircle style={styles.headerIcon} />
              <h2 style={styles.viewTitle}>Generate AI Practice Quiz</h2>
            </div>
            <p style={styles.description}>
              Generate custom multiple-choice quizzes using Google Gemini AI, based on your uploaded PDF study notes.
            </p>

            <div style={styles.form}>
              <div className="form-group">
                <label className="form-label" htmlFor="pdf-select">Select Source Notes</label>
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
                <label className="form-label">Number of Questions: {questionCount}</label>
                <input
                  type="range"
                  min="3"
                  max="10"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                  style={styles.slider}
                />
                <div style={styles.sliderLabels}>
                  <span>3</span>
                  <span>5</span>
                  <span>7</span>
                  <span>10</span>
                </div>
              </div>

              <button
                onClick={handleGenerateQuiz}
                className="btn btn-primary"
                style={styles.startBtn}
                disabled={pdfs.length === 0}
              >
                Start Generating Quiz
              </button>
            </div>
          </div>
        )}

        {/* 2. ACTIVE QUIZ TAKING */}
        {takingQuiz && quizQuestions.length > 0 && (
          <div style={styles.takingView}>
            <div style={styles.quizHeader}>
              <span style={styles.progressText}>Question {currentIdx + 1} of {quizQuestions.length}</span>
              <div style={styles.progressBarBg}>
                <div 
                  style={{ 
                    ...styles.progressBarFill, 
                    width: `${((currentIdx + 1) / quizQuestions.length) * 100}%` 
                  }} 
                />
              </div>
            </div>

            <h3 style={styles.questionText}>{quizQuestions[currentIdx].question}</h3>

            <div style={styles.optionsList}>
              {quizQuestions[currentIdx].options.map((option, idx) => {
                const isSelected = userAnswers[currentIdx] === option;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectOption(option)}
                    style={{
                      ...styles.optionCard,
                      backgroundColor: isSelected ? "var(--primary-glow)" : "rgba(255, 255, 255, 0.02)",
                      borderColor: isSelected ? "var(--primary)" : "var(--border-glass)"
                    }}
                  >
                    <span style={{ 
                      ...styles.optionLetter, 
                      backgroundColor: isSelected ? "var(--primary)" : "var(--border-glass-focused)",
                      color: isSelected ? "var(--text-opposite)" : "var(--text-main)"
                    }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span style={styles.optionText}>{option}</span>
                  </div>
                );
              })}
            </div>

            <div style={styles.navigationRow}>
              <button
                onClick={handlePrevQuestion}
                className="btn btn-secondary"
                disabled={currentIdx === 0}
                style={{ visibility: currentIdx === 0 ? "hidden" : "visible" }}
              >
                Previous
              </button>
              
              {currentIdx < quizQuestions.length - 1 ? (
                <button
                  onClick={handleNextQuestion}
                  className="btn btn-secondary"
                  disabled={!userAnswers[currentIdx]}
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="btn btn-primary"
                  disabled={Object.keys(userAnswers).length < quizQuestions.length}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3. QUIZ COMPLETED RESULTS DISPLAY */}
        {quizResult && (
          <div style={styles.resultsView}>
            <div style={styles.scoreContainer}>
              <FaAward style={styles.scoreAwardIcon} />
              <h2 style={styles.scoreTitle}>Quiz Completed!</h2>
              <div style={styles.scoreCircle}>
                <span style={styles.scoreTextMain}>{quizResult.score}</span>
                <span style={styles.scoreTextDivider}>/</span>
                <span style={styles.scoreTextSub}>{quizResult.total}</span>
              </div>
              <p style={styles.scorePctText}>
                {Math.round((quizResult.score / quizResult.total) * 100)}% Accuracy
              </p>
              
              <div style={styles.resultsActions}>
                <button className="btn btn-primary" onClick={handleRetakeQuiz}>
                  <FaRedo /> Retake Quiz
                </button>
                <button className="btn btn-secondary" onClick={() => setQuizResult(null)}>
                  New Quiz Configuration
                </button>
              </div>
            </div>

            {/* Answer Explanations Review */}
            <div style={styles.reviewSection}>
              <h3 style={styles.reviewHeader}>Question Review & AI Explanations</h3>
              <div style={styles.reviewList}>
                {quizResult.questions.map((q, idx) => {
                  const isCorrect = q.user_answer === q.correct_answer;
                  return (
                    <div key={idx} className="glass-card" style={styles.reviewCard}>
                      <h4 style={styles.reviewQuestion}>Q{idx + 1}: {q.question}</h4>
                      
                      <div style={styles.answerBlock}>
                        <div style={styles.answerLine}>
                          <span style={styles.answerLabel}>Your Answer:</span>
                          <span style={{ 
                            ...styles.answerVal,
                            color: isCorrect ? "var(--success)" : "var(--danger)"
                          }}>
                            {isCorrect ? <FaCheck style={styles.iconMargin} /> : <FaTimes style={styles.iconMargin} />}
                            {q.user_answer}
                          </span>
                        </div>
                        
                        {!isCorrect && (
                          <div style={styles.answerLine}>
                            <span style={styles.answerLabel}>Correct Answer:</span>
                            <span style={{ ...styles.answerVal, color: "var(--success)" }}>
                              <FaCheck style={styles.iconMargin} />
                              {q.correct_answer}
                            </span>
                          </div>
                        )}
                      </div>

                      <div style={styles.explanationBlock}>
                        <div style={styles.explanationTitle}>AI Explanation:</div>
                        <p style={styles.explanationText}>{q.explanation}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right side: Quiz History Table */}
      <div className="glass-card" style={styles.historySection}>
        <h3 style={styles.sectionHeader}>Quiz History Log</h3>
        
        {history.length > 0 ? (
          <div style={styles.historyList}>
            {history.map((attempt) => {
              const dateStr = new Date(attempt.taken_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });
              const pct = Math.round((attempt.score / attempt.total_questions) * 100);
              
              return (
                <div 
                  key={attempt.id} 
                  style={styles.historyItem} 
                  className="glass-card"
                  onClick={() => setReviewQuiz(attempt)}
                >
                  <div style={styles.historyItemMeta}>
                    <FaCalendarAlt style={styles.historyMetaIcon} />
                    <span>{dateStr}</span>
                  </div>
                  
                  <div style={styles.historyItemTopic}>
                    <FaBookOpen style={styles.historyMetaIcon} />
                    <span>{attempt.pdf?.file_name || "General Study Notes"}</span>
                  </div>

                  <div style={styles.historyItemScoreRow}>
                    <span style={styles.historyScoreLabel}>Score:</span>
                    <span style={{ 
                      ...styles.historyScoreVal,
                      color: pct >= 70 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--danger)"
                    }}>
                      {attempt.score}/{attempt.total_questions} ({pct}%)
                    </span>
                  </div>
                  
                  <button style={styles.reviewBtn}>
                    Review Details <FaChevronRight />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={styles.emptyHistory}>
            <p>No previous quiz history found.</p>
          </div>
        )}
      </div>

      {/* Review Modal for past quiz attempts */}
      <Modal
        isOpen={!!reviewQuiz}
        onClose={handleCloseReview}
        title={`Quiz Review: ${reviewQuiz?.pdf?.file_name || "General Notes"}`}
      >
        {reviewQuiz && (
          <div style={styles.modalScroll}>
            <div style={styles.modalStatsRow}>
              <div style={styles.modalStatField}>
                <span style={styles.modalStatLabel}>Attempt Date</span>
                <span style={styles.modalStatVal}>
                  {new Date(reviewQuiz.taken_at).toLocaleString()}
                </span>
              </div>
              <div style={styles.modalStatField}>
                <span style={styles.modalStatLabel}>Accuracy Score</span>
                <span style={{
                  ...styles.modalStatVal,
                  color: (reviewQuiz.score / reviewQuiz.total_questions) >= 0.7 ? "var(--success)" : "var(--danger)"
                }}>
                  {reviewQuiz.score} / {reviewQuiz.total_questions} ({Math.round((reviewQuiz.score / reviewQuiz.total_questions) * 100)}%)
                </span>
              </div>
            </div>

            <div style={styles.modalQuestionsList}>
              {reviewQuiz.questions_data.map((q, idx) => {
                const isCorrect = q.user_answer === q.correct_answer;
                return (
                  <div key={idx} style={styles.modalQuestionItem} className="glass-card">
                    <h5 style={styles.modalQText}>Question {idx + 1}: {q.question}</h5>
                    
                    <div style={styles.modalAnsBlock}>
                      <div>
                        <strong>Your Answer: </strong>
                        <span style={{ color: isCorrect ? "var(--success)" : "var(--danger)" }}>
                          {q.user_answer}
                        </span>
                      </div>
                      {!isCorrect && (
                        <div>
                          <strong>Correct Answer: </strong>
                          <span style={{ color: "var(--success)" }}>
                            {q.correct_answer}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div style={styles.modalExpBlock}>
                      <strong>AI Explanation:</strong>
                      <p style={styles.modalExpText}>{q.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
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
  quizWorkspace: {
    padding: "36px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    transform: "none",
  },
  setupView: {
    textAlign: "left",
  },
  sectionHeaderWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  },
  headerIcon: {
    fontSize: "1.8rem",
    color: "var(--primary)",
  },
  viewTitle: {
    fontSize: "1.6rem",
    fontWeight: "800",
    margin: 0,
  },
  description: {
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    lineHeight: "1.6",
    marginBottom: "24px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  selectInput: {
    width: "100%",
    background: "rgba(0,0,0,0.15)",
    cursor: "pointer",
  },
  slider: {
    width: "100%",
    height: "6px",
    borderRadius: "3px",
    background: "var(--border-glass-focused)",
    outline: "none",
    margin: "12px 0 6px 0",
    cursor: "pointer",
  },
  sliderLabels: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    fontWeight: "600",
    padding: "0 4px",
  },
  startBtn: {
    padding: "14px",
    marginTop: "20px",
  },
  takingView: {
    textAlign: "left",
  },
  quizHeader: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "24px",
  },
  progressText: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-muted)",
    textTransform: "uppercase",
  },
  progressBarBg: {
    width: "100%",
    height: "6px",
    background: "var(--border-glass-focused)",
    borderRadius: "3px",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    background: "var(--primary)",
    borderRadius: "3px",
    transition: "width 0.3s ease",
  },
  questionText: {
    fontSize: "1.25rem",
    fontWeight: "700",
    lineHeight: "1.5",
    marginBottom: "24px",
  },
  optionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  optionCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px 20px",
    borderRadius: "12px",
    border: "1px solid",
    cursor: "pointer",
    transition: "var(--transition-fast)",
  },
  optionLetter: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "0.85rem",
  },
  optionText: {
    fontSize: "0.95rem",
    fontWeight: "500",
  },
  navigationRow: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "28px",
  },
  resultsView: {
    textAlign: "left",
  },
  scoreContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    paddingBottom: "32px",
    borderBottom: "1px solid var(--border-glass)",
    marginBottom: "32px",
  },
  scoreAwardIcon: {
    fontSize: "3rem",
    color: "var(--warning)",
    marginBottom: "8px",
  },
  scoreTitle: {
    fontSize: "1.6rem",
    fontWeight: "800",
    marginBottom: "20px",
  },
  scoreCircle: {
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary-glow) 0%, rgba(0,0,0,0.2) 100%)",
    border: "4px solid var(--primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
  },
  scoreTextMain: {
    fontSize: "2.5rem",
    fontWeight: "800",
    color: "var(--text-main)",
  },
  scoreTextDivider: {
    fontSize: "1.5rem",
    color: "var(--text-muted)",
    margin: "0 4px",
  },
  scoreTextSub: {
    fontSize: "1.5rem",
    color: "var(--text-muted)",
    fontWeight: "600",
  },
  scorePctText: {
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "var(--text-muted)",
    marginBottom: "24px",
  },
  resultsActions: {
    display: "flex",
    gap: "12px",
  },
  reviewSection: {
    marginTop: "20px",
  },
  reviewHeader: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "16px",
  },
  reviewList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  reviewCard: {
    padding: "20px",
    transform: "none",
    boxShadow: "none",
  },
  reviewQuestion: {
    fontSize: "1.05rem",
    fontWeight: "700",
    lineHeight: "1.5",
    marginBottom: "12px",
  },
  answerBlock: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "12px",
  },
  answerLine: {
    display: "flex",
    gap: "8px",
    fontSize: "0.92rem",
  },
  answerLabel: {
    fontWeight: "600",
    color: "var(--text-muted)",
    width: "100px",
  },
  answerVal: {
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
  },
  iconMargin: {
    marginRight: "6px",
    fontSize: "0.85rem",
  },
  explanationBlock: {
    background: "rgba(0,0,0,0.15)",
    padding: "12px 16px",
    borderRadius: "8px",
  },
  explanationTitle: {
    fontSize: "0.85rem",
    fontWeight: "700",
    color: "var(--primary)",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  explanationText: {
    fontSize: "0.88rem",
    lineHeight: "1.5",
    margin: 0,
    color: "var(--text-muted)",
  },
  historySection: {
    padding: "24px",
    height: "fit-content",
    transform: "none",
  },
  sectionHeader: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "16px",
    textAlign: "left",
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxHeight: "650px",
    overflowY: "auto",
  },
  historyItem: {
    padding: "16px",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    textAlign: "left",
    transform: "none",
    boxShadow: "none",
  },
  historyItemMeta: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  historyMetaIcon: {
    color: "var(--primary)",
  },
  historyItemTopic: {
    fontSize: "0.88rem",
    fontWeight: "700",
    color: "var(--text-main)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  historyItemScoreRow: {
    display: "flex",
    gap: "8px",
    fontSize: "0.88rem",
  },
  historyScoreLabel: {
    color: "var(--text-muted)",
    fontWeight: "600",
  },
  historyScoreVal: {
    fontWeight: "800",
  },
  reviewBtn: {
    background: "none",
    border: "none",
    color: "var(--primary)",
    cursor: "pointer",
    fontSize: "0.82rem",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 0",
    width: "fit-content",
    marginTop: "4px",
  },
  emptyHistory: {
    textAlign: "center",
    padding: "32px 0",
    color: "var(--text-muted)",
  },
  modalScroll: {
    maxHeight: "65vh",
    overflowY: "auto",
    paddingRight: "6px",
    textAlign: "left",
  },
  modalStatsRow: {
    display: "flex",
    gap: "24px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "16px",
    marginBottom: "20px",
  },
  modalStatField: {
    display: "flex",
    flexDirection: "column",
  },
  modalStatLabel: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    fontWeight: "600",
  },
  modalStatVal: {
    fontSize: "0.95rem",
    fontWeight: "700",
    marginTop: "2px",
  },
  modalQuestionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  modalQuestionItem: {
    padding: "16px",
    transform: "none",
    boxShadow: "none",
  },
  modalQText: {
    fontSize: "0.98rem",
    fontWeight: "700",
    lineHeight: "1.4",
    marginBottom: "12px",
  },
  modalAnsBlock: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    fontSize: "0.88rem",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "10px",
    marginBottom: "10px",
  },
  modalExpBlock: {
    background: "rgba(0,0,0,0.15)",
    padding: "10px 14px",
    borderRadius: "6px",
  },
  modalExpText: {
    fontSize: "0.85rem",
    margin: "4px 0 0 0",
    color: "var(--text-muted)",
    lineHeight: "1.4",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveQuizLayout = (mq) => {
    if (mq.matches) {
      styles.container.gridTemplateColumns = "1fr";
    } else {
      styles.container.gridTemplateColumns = "2fr 1fr";
    }
  };
  mediaQuery.addListener(applyResponsiveQuizLayout);
  applyResponsiveQuizLayout(mediaQuery);
}

export default QuizGenerator;
