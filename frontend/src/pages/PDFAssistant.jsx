import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { 
  FaUpload, 
  FaFilePdf, 
  FaTrash, 
  FaLightbulb, 
  FaBookOpen, 
  FaQuestion, 
  FaBrain, 
  FaListUl,
  FaFolderOpen
} from "react-icons/fa";

const PDFAssistant = () => {
  const [pdfs, setPdfs] = useState([]);
  const [activePdf, setActivePdf] = useState(null);
  const [activeTab, setActiveTab] = useState("summary"); // summary, keyPoints, definitions, faqs
  const [loadingList, setLoadingList] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPDFs();
  }, []);

  const fetchPDFs = async () => {
    try {
      setLoadingList(true);
      const res = await api.get("/api/pdfs/");
      setPdfs(res.data);
      if (res.data.length > 0 && !activePdf) {
        setActivePdf(res.data[0]);
      }
    } catch (err) {
      console.error("Error loading PDF listings:", err);
    } finally {
      setLoadingList(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setUploadError("Only standard PDF documents can be processed.");
      return;
    }

    setUploadError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/api/pdfs/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setPdfs((prev) => [res.data, ...prev]);
      setActivePdf(res.data);
      setActiveTab("summary");
    } catch (err) {
      console.error("PDF upload failure:", err);
      setUploadError(err.response?.data?.detail || "Processing PDF failed. Ensure text is selectable.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePDF = async (pdfId, e) => {
    e.stopPropagation(); // Avoid selecting the deleted item
    if (!window.confirm("Are you sure you want to delete this PDF and its generated study notes?")) return;

    try {
      await api.delete(`/api/pdfs/${pdfId}`);
      setPdfs((prev) => prev.filter((p) => p.id !== pdfId));
      if (activePdf?.id === pdfId) {
        setActivePdf(null);
      }
    } catch (err) {
      console.error("PDF delete error:", err);
    }
  };

  const handleStartQuiz = () => {
    if (activePdf) {
      navigate(`/quizzes?pdf_id=${activePdf.id}`);
    }
  };

  const handleCreateCards = () => {
    if (activePdf) {
      navigate(`/flashcards?pdf_id=${activePdf.id}`);
    }
  };

  return (
    <div style={styles.container} className="page-transition">
      {/* Sidebar - PDF lists */}
      <div className="glass-card" style={styles.sidebarSection}>
        <h3 style={styles.sectionHeader}>Document Library</h3>
        
        {/* Upload Button */}
        <label style={styles.uploadBox} className={uploading ? "disabled" : ""}>
          <FaUpload style={styles.uploadIcon} />
          <span style={styles.uploadText}>{uploading ? "Processing AI Analysis..." : "Upload New PDF Note"}</span>
          <input 
            type="file" 
            accept=".pdf" 
            style={{ display: "none" }} 
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </label>
        
        {uploadError && <p style={styles.errorText}>{uploadError}</p>}

        {loadingList ? (
          <div style={{ marginTop: "20px" }}>
            <LoadingSpinner message="Scanning library..." />
          </div>
        ) : pdfs.length > 0 ? (
          <div style={styles.pdfList}>
            {pdfs.map((pdf) => {
              const isSelected = activePdf?.id === pdf.id;
              return (
                <div
                  key={pdf.id}
                  onClick={() => setActivePdf(pdf)}
                  style={{
                    ...styles.pdfItem,
                    backgroundColor: isSelected ? "var(--primary-glow)" : "rgba(255,255,255,0.02)",
                    borderColor: isSelected ? "var(--primary)" : "var(--border-glass)",
                  }}
                >
                  <FaFilePdf style={{ color: isSelected ? "var(--primary)" : "var(--text-muted)", fontSize: "1.2rem" }} />
                  <span style={styles.pdfName}>{pdf.file_name}</span>
                  <button 
                    style={styles.deleteBtn} 
                    onClick={(e) => handleDeletePDF(pdf.id, e)}
                    aria-label="Delete document"
                  >
                    <FaTrash />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={styles.emptyLibrary}>
            <FaFolderOpen style={styles.emptyIcon} />
            <p>Your library is empty.</p>
          </div>
        )}
      </div>

      {/* Main Workspace - PDF AI summary */}
      <div className="glass-card" style={styles.workspace}>
        {activePdf ? (
          <div style={styles.workspaceInner}>
            <div style={styles.workspaceHeader}>
              <h2 style={styles.docTitle}>{activePdf.file_name}</h2>
              <div style={styles.actionsRow}>
                <button className="btn btn-primary" onClick={handleCreateCards} style={styles.actionBtn}>
                  <FaBrain /> Build Flashcards
                </button>
                <button className="btn btn-secondary" onClick={handleStartQuiz} style={styles.actionBtn}>
                  <FaQuestion /> Generate Quiz
                </button>
              </div>
            </div>

            {/* AI Analysis Tab triggers */}
            <div style={styles.tabBar}>
              {["summary", "keyPoints", "definitions", "faqs"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    ...styles.tabButton,
                    color: activeTab === tab ? "var(--primary)" : "var(--text-muted)",
                    borderBottomColor: activeTab === tab ? "var(--primary)" : "transparent",
                  }}
                >
                  {tab === "summary" && "AI Summary"}
                  {tab === "keyPoints" && "Key Points"}
                  {tab === "definitions" && "Definitions"}
                  {tab === "faqs" && "FAQs"}
                </button>
              ))}
            </div>

            {/* Tab content display */}
            <div style={styles.tabContent}>
              {activeTab === "summary" && (
                <div style={styles.summaryView}>
                  <p style={styles.summaryText}>{activePdf.summary}</p>
                </div>
              )}

              {activeTab === "keyPoints" && (
                <ul style={styles.bulletsList}>
                  {activePdf.key_points?.map((pt, i) => (
                    <li key={i} style={styles.bulletItem}>
                      <FaListUl style={styles.bulletIcon} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "definitions" && (
                <div style={styles.tableContainer}>
                  {activePdf.definitions && activePdf.definitions.length > 0 ? (
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Term / Concept</th>
                          <th style={styles.th}>Definition</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activePdf.definitions.map((def, i) => (
                          <tr key={i} style={styles.tr}>
                            <td style={styles.tdTerm}>{def.term}</td>
                            <td style={styles.tdDef}>{def.definition}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p style={styles.emptyTabMsg}>No definitions extracted from this note.</p>
                  )}
                </div>
              )}

              {activeTab === "faqs" && (
                <div style={styles.faqsList}>
                  {activePdf.faqs && activePdf.faqs.length > 0 ? (
                    activePdf.faqs.map((faq, i) => (
                      <div key={i} style={styles.faqCard} className="glass-card">
                        <div style={styles.faqQuestion}>
                          <FaLightbulb style={{ color: "var(--warning)", marginRight: "8px" }} />
                          <strong>Q: {faq.question}</strong>
                        </div>
                        <div style={styles.faqAnswer}>
                          <strong>A:</strong> {faq.answer}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={styles.emptyTabMsg}>No FAQ content generated for this note.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={styles.selectDocMsg}>
            <BookOpenIcon style={styles.selectIcon} />
            <h3>No Document Selected</h3>
            <p>Upload a PDF note or select an item from your library to view AI study aids.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Quick Custom Book Icon
const BookOpenIcon = ({ style }) => <FaBookOpen style={style} />;

const styles = {
  container: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: "28px",
    minHeight: "calc(100vh - 120px)",
  },
  sidebarSection: {
    display: "flex",
    flexDirection: "column",
    padding: "24px",
    height: "fit-content",
    transform: "none",
  },
  sectionHeader: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "16px",
  },
  uploadBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "20px",
    border: "2px dashed var(--border-glass-focused)",
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "center",
    background: "rgba(0,0,0,0.1)",
    transition: "var(--transition-fast)",
  },
  uploadIcon: {
    fontSize: "1.5rem",
    color: "var(--primary)",
  },
  uploadText: {
    fontSize: "0.85rem",
    fontWeight: "600",
  },
  errorText: {
    color: "var(--danger)",
    fontSize: "0.8rem",
    marginTop: "10px",
    textAlign: "left",
  },
  pdfList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginTop: "20px",
    maxHeight: "350px",
    overflowY: "auto",
  },
  pdfItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 14px",
    borderRadius: "8px",
    border: "1px solid transparent",
    cursor: "pointer",
    transition: "var(--transition-fast)",
  },
  pdfName: {
    fontSize: "0.88rem",
    fontWeight: "600",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    flexGrow: 1,
    textAlign: "left",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontSize: "0.9rem",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
  emptyLibrary: {
    textAlign: "center",
    padding: "36px 0",
    color: "var(--text-muted)",
  },
  emptyIcon: {
    fontSize: "2.5rem",
    marginBottom: "12px",
    opacity: 0.5,
  },
  workspace: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    transform: "none",
  },
  workspaceInner: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  workspaceHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "20px",
    gap: "20px",
  },
  docTitle: {
    fontSize: "1.4rem",
    fontWeight: "800",
    textAlign: "left",
    margin: 0,
    lineHeight: "1.3",
  },
  actionsRow: {
    display: "flex",
    gap: "12px",
  },
  actionBtn: {
    padding: "10px 18px",
    fontSize: "0.88rem",
  },
  tabBar: {
    display: "flex",
    borderBottom: "1px solid var(--border-glass)",
    marginTop: "20px",
    overflowX: "auto",
  },
  tabButton: {
    background: "none",
    border: "none",
    borderBottom: "2px solid transparent",
    padding: "12px 20px",
    fontSize: "0.92rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "var(--transition-fast)",
    whiteSpace: "nowrap",
  },
  tabContent: {
    paddingTop: "24px",
    flexGrow: 1,
    textAlign: "left",
  },
  summaryView: {
    lineHeight: "1.7",
    color: "var(--text-main)",
    fontSize: "1.05rem",
  },
  summaryText: {
    margin: 0,
  },
  bulletsList: {
    listStyleType: "none",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  bulletItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    fontSize: "1rem",
    lineHeight: "1.5",
  },
  bulletIcon: {
    color: "var(--primary)",
    marginTop: "5px",
    fontSize: "0.9rem",
    flexShrink: 0,
  },
  tableContainer: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.95rem",
  },
  th: {
    borderBottom: "2px solid var(--border-glass-focused)",
    padding: "12px",
    textAlign: "left",
    fontWeight: "700",
    color: "var(--text-muted)",
  },
  tr: {
    borderBottom: "1px solid var(--border-glass)",
  },
  tdTerm: {
    padding: "12px",
    fontWeight: "700",
    color: "var(--primary)",
    width: "30%",
    verticalAlign: "top",
  },
  tdDef: {
    padding: "12px",
    lineHeight: "1.5",
    verticalAlign: "top",
  },
  faqsList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  faqCard: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    transform: "none",
    boxShadow: "none",
  },
  faqQuestion: {
    fontSize: "1rem",
    color: "var(--text-main)",
    display: "flex",
    alignItems: "center",
  },
  faqAnswer: {
    fontSize: "0.95rem",
    lineHeight: "1.5",
    color: "var(--text-muted)",
    paddingLeft: "26px",
  },
  selectDocMsg: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    margin: "auto",
    padding: "40px",
    textAlign: "center",
    color: "var(--text-muted)",
    gap: "12px",
  },
  selectIcon: {
    fontSize: "3.5rem",
    color: "var(--primary)",
    opacity: 0.6,
  },
  emptyTabMsg: {
    color: "var(--text-muted)",
    textAlign: "center",
    padding: "20px 0",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveLayout = (mq) => {
    if (mq.matches) {
      styles.container.gridTemplateColumns = "1fr";
      styles.workspaceHeader.flexDirection = "column";
      styles.workspaceHeader.alignItems = "stretch";
      styles.actionsRow.justifyContent = "flex-start";
    } else {
      styles.container.gridTemplateColumns = "1fr 2fr";
      styles.workspaceHeader.flexDirection = "row";
      styles.workspaceHeader.alignItems = "center";
      styles.actionsRow.justifyContent = "flex-end";
    }
  };
  mediaQuery.addListener(applyResponsiveLayout);
  applyResponsiveLayout(mediaQuery);
}

export default PDFAssistant;
