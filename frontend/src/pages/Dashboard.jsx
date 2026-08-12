import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { 
  FaBook, 
  FaQuestion, 
  FaClone, 
  FaFilePdf, 
  FaHourglassHalf, 
  FaFire, 
  FaArrowRight, 
  FaCheckSquare, 
  FaRegSquare, 
  FaPlusCircle,
  FaAward
} from "react-icons/fa";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [examInfo, setExamInfo] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Parallel fetching of dashboard data
        const [statsRes, examRes, tasksRes] = await Promise.all([
          api.get("/api/analytics/dashboard"),
          api.get("/api/planner/countdown"),
          api.get(`/api/planner/tasks?target_date=${new Date().toISOString().split('T')[0]}`)
        ]);

        setStats(statsRes.data);
        setExamInfo(examRes.data);
        setTasks(tasksRes.data.slice(0, 4)); // Show first 4 tasks
      } catch (err) {
        console.error("Dashboard fetching error:", err);
        setError("Unable to retrieve dashboard metrics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleToggleTask = async (task) => {
    try {
      const updatedStatus = !task.is_completed;
      const res = await api.put(`/api/planner/tasks/${task.id}`, {
        is_completed: updatedStatus
      });
      
      // Update local state
      setTasks(prev => prev.map(t => t.id === task.id ? res.data : t));
      
      // Recalculate stats counts
      setStats(prev => ({
        ...prev,
        tasks_completed: updatedStatus ? prev.tasks_completed + 1 : prev.tasks_completed - 1
      }));
    } catch (err) {
      console.error("Task update error:", err);
    }
  };

  if (loading) return <LoadingSpinner message="Assembling your study workspace..." />;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div style={styles.container} className="page-transition">
      {/* Welcome Banner */}
      <div className="glass-card" style={styles.welcomeBanner}>
        <div style={styles.welcomeText}>
          <h2 style={styles.welcomeTitle}>{getGreeting()}, {user?.username}! 👋</h2>
          <p style={styles.welcomeSubtitle}>
            Ready to study? Here is your daily summary and learning progress. 
            Keep up the streak to maximize retention!
          </p>
          <div style={styles.bannerActions}>
            <Link to="/pdfs" className="btn btn-primary">
              <FaPlusCircle /> Upload Study Notes
            </Link>
            <Link to="/planner" className="btn btn-secondary">
              Update Planner
            </Link>
          </div>
        </div>
        <div style={styles.welcomeStats}>
          <div style={styles.streakIndicator}>
            <FaFire style={styles.bannerFire} />
            <div>
              <div style={styles.bannerStreakNum}>{stats?.streak_count || 1}</div>
              <div style={styles.bannerStreakTxt}>Day Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left column main / Right column sidebar */}
      <div style={styles.layoutGrid}>
        <div style={styles.mainCol}>
          
          {/* Quick Statistics Row */}
          <h3 style={styles.sectionHeader}>Study Metrics</h3>
          <div style={styles.statsGrid}>
            <div className="glass-card" style={styles.statCard}>
              <div style={{ ...styles.statIconWrapper, background: "rgba(143, 96, 255, 0.15)", color: "var(--primary)" }}>
                <FaFilePdf />
              </div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{stats?.total_pdfs || 0}</div>
                <div style={styles.statLabel}>Analyzed PDFs</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={{ ...styles.statIconWrapper, background: "rgba(0, 176, 255, 0.15)", color: "var(--secondary)" }}>
                <FaBook />
              </div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{stats?.total_notes || 0}</div>
                <div style={styles.statLabel}>Written Notes</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={{ ...styles.statIconWrapper, background: "rgba(0, 230, 118, 0.15)", color: "var(--success)" }}>
                <FaClone />
              </div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{stats?.learned_flashcards || 0} / {stats?.total_flashcards || 0}</div>
                <div style={styles.statLabel}>Cards Learned</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={{ ...styles.statIconWrapper, background: "rgba(255, 234, 0, 0.15)", color: "var(--warning)" }}>
                <FaAward />
              </div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{stats?.avg_quiz_score ? `${stats.avg_quiz_score}%` : "N/A"}</div>
                <div style={styles.statLabel}>Avg Quiz Score</div>
              </div>
            </div>
          </div>

          {/* Quick AI Generators Navigation */}
          <h3 style={styles.sectionHeader}>AI Generators</h3>
          <div style={styles.aiGrid}>
            <Link to="/pdfs" className="glass-card" style={styles.aiCard}>
              <FaFilePdf style={styles.aiCardIcon} />
              <h4>PDF Summarizer</h4>
              <p>Extract instant key points, definitions, and summaries from your PDF notes.</p>
              <span style={styles.aiCardLink}>Open Tool <FaArrowRight /></span>
            </Link>

            <Link to="/quizzes" className="glass-card" style={styles.aiCard}>
              <FaQuestion style={styles.aiCardIcon} />
              <h4>Quiz Generator</h4>
              <p>Generate multi-choice quizzes customized from your PDF notes with explanations.</p>
              <span style={styles.aiCardLink}>Open Tool <FaArrowRight /></span>
            </Link>

            <Link to="/flashcards" className="glass-card" style={styles.aiCard}>
              <FaClone style={styles.aiCardIcon} />
              <h4>Flashcard Deck</h4>
              <p>Review dynamically generated flashcards with CSS 3D flipping effects.</p>
              <span style={styles.aiCardLink}>Open Tool <FaArrowRight /></span>
            </Link>
          </div>
        </div>

        {/* Sidebar Column */}
        <div style={styles.sideCol}>
          {/* Exam Countdown Widget */}
          <div className="glass-card" style={styles.examCard}>
            <div style={styles.examHeader}>
              <FaHourglassHalf style={styles.examIcon} />
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Exam Countdown</h3>
            </div>
            
            {examInfo?.has_exam ? (
              <div style={styles.examBody}>
                <div style={styles.daysCount}>
                  <span style={styles.daysNumber}>{examInfo.closest_exam.days_remaining}</span>
                  <span style={styles.daysLabel}>Days Left</span>
                </div>
                <div style={styles.examName}>{examInfo.closest_exam.title}</div>
                <div style={styles.examDate}>Due: {examInfo.closest_exam.target_date}</div>
              </div>
            ) : (
              <div style={styles.emptyExam}>
                <p>No exams configured in study planner.</p>
                <Link to="/planner" style={styles.emptyLink}>Schedule Exam</Link>
              </div>
            )}
          </div>

          {/* Daily study goals / checklist */}
          <div className="glass-card" style={styles.taskCard}>
            <h3 style={styles.taskCardTitle}>Today's Study Planner</h3>
            {tasks.length > 0 ? (
              <div style={styles.taskList}>
                {tasks.map((task) => (
                  <div 
                    key={task.id} 
                    style={styles.taskItem} 
                    onClick={() => handleToggleTask(task)}
                  >
                    <button style={styles.checkBtn}>
                      {task.is_completed ? (
                        <FaCheckSquare style={{ color: "var(--success)" }} />
                      ) : (
                        <FaRegSquare style={{ color: "var(--text-muted)" }} />
                      )}
                    </button>
                    <span style={{ 
                      ...styles.taskText,
                      textDecoration: task.is_completed ? "line-through" : "none",
                      color: task.is_completed ? "var(--text-muted)" : "var(--text-main)"
                    }}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.emptyTasks}>
                <p>No study tasks assigned for today.</p>
                <Link to="/planner" style={styles.emptyLink}>Create a Task</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  welcomeBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "36px",
    background: "linear-gradient(135deg, rgba(143, 96, 255, 0.15) 0%, rgba(0, 229, 255, 0.05) 100%)",
    border: "1px solid rgba(143, 96, 255, 0.2)",
    transform: "none",
  },
  welcomeText: {
    maxWidth: "65%",
  },
  welcomeTitle: {
    fontSize: "1.8rem",
    fontWeight: "800",
    marginBottom: "10px",
  },
  welcomeSubtitle: {
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    lineHeight: "1.6",
    marginBottom: "20px",
  },
  bannerActions: {
    display: "flex",
    gap: "12px",
  },
  welcomeStats: {
    display: "flex",
  },
  streakIndicator: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px 24px",
    background: "rgba(255, 110, 64, 0.1)",
    border: "1px solid rgba(255, 110, 64, 0.3)",
    borderRadius: "16px",
  },
  bannerFire: {
    fontSize: "2.5rem",
    color: "#ff6e40",
    filter: "drop-shadow(0 0 8px rgba(255, 110, 64, 0.5))",
  },
  bannerStreakNum: {
    fontSize: "1.8rem",
    fontWeight: "800",
    lineHeight: "1.1",
  },
  bannerStreakTxt: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  layoutGrid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "28px",
  },
  mainCol: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  sideCol: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  sectionHeader: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "8px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "20px",
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px 24px",
  },
  statIconWrapper: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.25rem",
  },
  statInfo: {
    display: "flex",
    flexDirection: "column",
  },
  statValue: {
    fontSize: "1.35rem",
    fontWeight: "800",
    color: "var(--text-main)",
  },
  statLabel: {
    fontSize: "0.82rem",
    color: "var(--text-muted)",
    fontWeight: "600",
  },
  aiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
  },
  aiCard: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "24px",
    textAlign: "left",
    cursor: "pointer",
  },
  aiCardIcon: {
    fontSize: "2.2rem",
    color: "var(--primary)",
    marginBottom: "4px",
  },
  aiCardLink: {
    marginTop: "auto",
    fontSize: "0.85rem",
    fontWeight: "700",
    color: "var(--primary)",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
  },
  examCard: {
    padding: "24px",
    transform: "none",
  },
  examHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "16px",
  },
  examIcon: {
    color: "var(--secondary)",
  },
  examBody: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  daysCount: {
    width: "110px",
    height: "110px",
    borderRadius: "50%",
    border: "4px solid var(--border-glass)",
    borderTopColor: "var(--secondary)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
    background: "rgba(0,0,0,0.15)",
    boxShadow: "inset 0 0 10px rgba(0,0,0,0.3)",
  },
  daysNumber: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--secondary)",
    lineHeight: "1.1",
  },
  daysLabel: {
    fontSize: "0.68rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
  },
  examName: {
    fontWeight: "700",
    fontSize: "1rem",
    color: "var(--text-main)",
    marginBottom: "4px",
  },
  examDate: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  emptyExam: {
    textAlign: "center",
    padding: "16px 0",
    fontSize: "0.9rem",
    color: "var(--text-muted)",
  },
  emptyLink: {
    display: "inline-block",
    marginTop: "8px",
    fontSize: "0.85rem",
    fontWeight: "700",
  },
  taskCard: {
    padding: "24px",
    transform: "none",
  },
  taskCardTitle: {
    fontSize: "1.1rem",
    fontWeight: "700",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "16px",
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  taskItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    padding: "8px 12px",
    borderRadius: "8px",
    transition: "var(--transition-fast)",
  },
  checkBtn: {
    background: "none",
    border: "none",
    fontSize: "1.1rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  taskText: {
    fontSize: "0.92rem",
    fontWeight: "500",
  },
  emptyTasks: {
    textAlign: "center",
    padding: "16px 0",
    fontSize: "0.9rem",
    color: "var(--text-muted)",
  },
  // Responsive grid adjustments
};

// Apply layout responsiveness via JS triggers
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveStyles = (mq) => {
    if (mq.matches) {
      styles.layoutGrid.gridTemplateColumns = "1fr";
      styles.welcomeBanner.flexDirection = "column";
      styles.welcomeBanner.alignItems = "stretch";
      styles.welcomeText.maxWidth = "100%";
      styles.welcomeStats.justifyContent = "flex-start";
      styles.welcomeStats.marginTop = "20px";
      styles.aiGrid.gridTemplateColumns = "1fr";
    } else {
      styles.layoutGrid.gridTemplateColumns = "2fr 1fr";
      styles.welcomeBanner.flexDirection = "row";
      styles.welcomeBanner.alignItems = "center";
      styles.welcomeText.maxWidth = "65%";
      styles.welcomeStats.justifyContent = "flex-end";
      styles.welcomeStats.marginTop = "0";
      styles.aiGrid.gridTemplateColumns = "repeat(3, 1fr)";
    }
  };
  mediaQuery.addListener(applyResponsiveStyles);
  applyResponsiveStyles(mediaQuery);
}

export default Dashboard;
