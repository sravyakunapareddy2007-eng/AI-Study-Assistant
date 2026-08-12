import React, { useState, useEffect } from "react";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { 
  FaStickyNote, 
  FaSearch, 
  FaTrash, 
  FaSave, 
  FaPlusCircle,
  FaEdit
} from "react-icons/fa";

const NotesManager = () => {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNote, setActiveNote] = useState(null);
  
  // Editor States
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, [searchQuery]);

  const fetchNotes = async () => {
    try {
      setLoadingList(true);
      const res = await api.get(`/api/notes/?search=${searchQuery}`);
      setNotes(res.data);
      if (res.data.length > 0 && !activeNote) {
        handleSelectNote(res.data[0]);
      }
    } catch (err) {
      console.error("Error loading notes:", err);
    } finally {
      setLoadingList(false);
    }
  };

  const handleSelectNote = (note) => {
    setActiveNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleStartNewNote = () => {
    setActiveNote(null);
    setEditTitle("");
    setEditContent("");
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) {
      alert("Note must have a title and content.");
      return;
    }

    setSaving(true);
    try {
      if (activeNote) {
        // Update existing note
        const res = await api.put(`/api/notes/${activeNote.id}`, {
          title: editTitle.trim(),
          content: editContent.trim()
        });
        
        // Update local list
        setNotes((prev) => 
          prev.map((n) => (n.id === activeNote.id ? res.data : n))
        );
        setActiveNote(res.data);
      } else {
        // Create new note
        const res = await api.post("/api/notes/", {
          title: editTitle.trim(),
          content: editContent.trim()
        });
        setNotes((prev) => [res.data, ...prev]);
        setActiveNote(res.data);
      }
      alert("Note saved successfully!");
    } catch (err) {
      console.error("Error saving note:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId, e) => {
    e.stopPropagation(); // Avoid selecting the deleted note
    if (!window.confirm("Are you sure you want to delete this study note?")) return;

    try {
      await api.delete(`/api/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      if (activeNote?.id === noteId) {
        handleStartNewNote();
      }
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  return (
    <div style={styles.container} className="page-transition">
      {/* Left side: Notes list */}
      <div className="glass-card" style={styles.listSection}>
        <div style={styles.listHeader}>
          <h3 style={styles.sectionHeader}>Study Notes</h3>
          <button className="btn btn-primary" onClick={handleStartNewNote} style={styles.newBtn}>
            <FaPlusCircle /> New Note
          </button>
        </div>

        {/* Search zone */}
        <div style={styles.searchContainer}>
          <FaSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search notes..."
            className="form-input"
            style={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {loadingList ? (
          <div style={{ marginTop: "20px" }}>
            <LoadingSpinner message="Searching notebook..." />
          </div>
        ) : notes.length > 0 ? (
          <div style={styles.notesList}>
            {notes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              const dateStr = new Date(note.updated_at).toLocaleDateString();
              return (
                <div
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  style={{
                    ...styles.noteItem,
                    backgroundColor: isSelected ? "var(--primary-glow)" : "rgba(255,255,255,0.02)",
                    borderColor: isSelected ? "var(--primary)" : "var(--border-glass)",
                  }}
                >
                  <div style={styles.noteItemHeader}>
                    <FaStickyNote style={{ color: isSelected ? "var(--primary)" : "var(--text-muted)", fontSize: "1.1rem" }} />
                    <span style={styles.noteName}>{note.title}</span>
                    <button 
                      style={styles.deleteBtn} 
                      onClick={(e) => handleDeleteNote(note.id, e)}
                      aria-label="Delete note"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  <p style={styles.noteSnippet}>{note.content.substring(0, 60)}...</p>
                  <div style={styles.noteDate}>{dateStr}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={styles.emptyList}>
            <FaStickyNote style={styles.emptyIcon} />
            <p>No notes found.</p>
          </div>
        )}
      </div>

      {/* Right side: Active Editor */}
      <div className="glass-card" style={styles.editorSection}>
        <div style={styles.editorHeader}>
          <FaEdit style={{ color: "var(--primary)", fontSize: "1.2rem" }} />
          <h3 style={{ margin: 0, fontSize: "1.25rem" }}>
            {activeNote ? "Edit Note" : "Write New Note"}
          </h3>
        </div>

        <form onSubmit={handleSaveNote} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="note-title">Note Title</label>
            <input
              id="note-title"
              type="text"
              placeholder="e.g. PCA Dimension Reduction notes"
              className="form-input"
              style={styles.titleInput}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
              disabled={saving}
            />
          </div>

          <div className="form-group" style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
            <label className="form-label" htmlFor="note-content">Note Content</label>
            <textarea
              id="note-content"
              placeholder="Write formulas, algorithms, descriptions..."
              className="form-input"
              style={styles.textarea}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              required
              disabled={saving}
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${saving ? "btn-disabled" : ""}`}
            style={styles.saveBtn}
            disabled={saving}
          >
            <FaSave /> {saving ? "Saving..." : "Save Note"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: "28px",
    minHeight: "calc(100vh - 120px)",
  },
  listSection: {
    display: "flex",
    flexDirection: "column",
    padding: "24px",
    height: "fit-content",
    transform: "none",
  },
  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  sectionHeader: {
    fontSize: "1.2rem",
    fontWeight: "700",
    margin: 0,
  },
  newBtn: {
    padding: "8px 14px",
    fontSize: "0.85rem",
  },
  searchContainer: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    marginBottom: "16px",
  },
  searchIcon: {
    position: "absolute",
    left: "14px",
    color: "var(--text-muted)",
    fontSize: "0.9rem",
  },
  searchInput: {
    width: "100%",
    paddingLeft: "40px",
    background: "rgba(0,0,0,0.15)",
    fontSize: "0.88rem",
    paddingTop: "10px",
    paddingBottom: "10px",
  },
  notesList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxHeight: "450px",
    overflowY: "auto",
  },
  noteItem: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid transparent",
    cursor: "pointer",
    transition: "var(--transition-fast)",
    textAlign: "left",
  },
  noteItemHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  noteName: {
    fontSize: "0.95rem",
    fontWeight: "700",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    flexGrow: 1,
    color: "var(--text-main)",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
  noteSnippet: {
    fontSize: "0.82rem",
    color: "var(--text-muted)",
    margin: 0,
    lineHeight: "1.4",
  },
  noteDate: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    alignSelf: "flex-end",
    fontWeight: "600",
  },
  emptyList: {
    textAlign: "center",
    padding: "36px 0",
    color: "var(--text-muted)",
  },
  emptyIcon: {
    fontSize: "2.2rem",
    marginBottom: "12px",
    opacity: 0.5,
  },
  editorSection: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    transform: "none",
    height: "100%",
  },
  editorHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "16px",
    marginBottom: "24px",
    textAlign: "left",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    flexGrow: 1,
  },
  titleInput: {
    width: "100%",
    background: "rgba(0,0,0,0.15)",
    fontSize: "1.1rem",
    fontWeight: "700",
  },
  textarea: {
    width: "100%",
    flexGrow: 1,
    minHeight: "260px",
    background: "rgba(0,0,0,0.15)",
    fontFamily: "inherit",
    fontSize: "0.95rem",
    lineHeight: "1.6",
    resize: "none",
  },
  saveBtn: {
    padding: "14px",
    fontSize: "0.95rem",
    width: "100%",
    marginTop: "16px",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveNotesLayout = (mq) => {
    if (mq.matches) {
      styles.container.gridTemplateColumns = "1fr";
    } else {
      styles.container.gridTemplateColumns = "1fr 2fr";
    }
  };
  mediaQuery.addListener(applyResponsiveNotesLayout);
  applyResponsiveNotesLayout(mediaQuery);
}

export default NotesManager;
