import React, { useState, useEffect } from "react";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { 
  FaCalendarAlt, 
  FaHourglassHalf, 
  FaPlusCircle, 
  FaTrash, 
  FaCheckSquare, 
  FaRegSquare, 
  FaRegCalendarCheck,
  FaCalendarWeek
} from "react-icons/fa";

const StudyPlanner = () => {
  const [tasks, setTasks] = useState([]);
  const [examInfo, setExamInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Form States
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDate, setNewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newType, setNewType] = useState("daily"); // daily, weekly
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPlannerData();
  }, [viewDate]);

  const fetchPlannerData = async () => {
    try {
      setLoading(true);
      const [tasksRes, examRes] = await Promise.all([
        api.get(`/api/planner/tasks?target_date=${viewDate}`),
        api.get("/api/planner/countdown")
      ]);

      setTasks(tasksRes.data);
      setExamInfo(examRes.data);
    } catch (err) {
      console.error("Error loading planner data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post("/api/planner/tasks", {
        title: newTitle.trim(),
        description: newDesc.trim(),
        target_date: newDate,
        plan_type: newType
      });

      // If the task was created for the active view date, prepend it
      if (newDate === viewDate) {
        setTasks((prev) => [res.data, ...prev]);
      }

      // Refresh countdowns
      const examRes = await api.get("/api/planner/countdown");
      setExamInfo(examRes.data);

      setNewTitle("");
      setNewDesc("");
      // Reset date to today
      setNewDate(new Date().toISOString().split('T')[0]);
    } catch (err) {
      console.error("Error saving task:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const updatedStatus = !task.is_completed;
      const res = await api.put(`/api/planner/tasks/${task.id}`, {
        is_completed: updatedStatus
      });

      // Update in local tasks list
      setTasks((prev) => 
        prev.map((t) => (t.id === task.id ? res.data : t))
      );

      // Refresh countdowns (if completed task was closest exam)
      const examRes = await api.get("/api/planner/countdown");
      setExamInfo(examRes.data);
    } catch (err) {
      console.error("Error updating task status:", err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this study task?")) return;

    try {
      await api.delete(`/api/planner/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      // Refresh countdowns
      const examRes = await api.get("/api/planner/countdown");
      setExamInfo(examRes.data);
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  return (
    <div style={styles.container} className="page-transition">
      {/* Left Column: Countdowns & Task Creation Form */}
      <div style={styles.sideCol}>
        
        {/* Countdown Card */}
        <div className="glass-card" style={styles.examCard}>
          <div style={styles.cardHeader}>
            <FaHourglassHalf style={{ color: "var(--secondary)", fontSize: "1.1rem" }} />
            <h3 style={styles.cardTitle}>Upcoming Exams</h3>
          </div>

          {examInfo?.has_exam ? (
            <div style={styles.examBody}>
              <div style={styles.countdownValue}>
                <span style={styles.countdownNumber}>{examInfo.closest_exam.days_remaining}</span>
                <span style={styles.countdownUnit}>Days Left</span>
              </div>
              <h4 style={styles.examTitle}>{examInfo.closest_exam.title}</h4>
              <p style={styles.examMeta}>Target Date: {examInfo.closest_exam.target_date}</p>
              
              {examInfo.all_exams.length > 1 && (
                <div style={styles.upcomingList}>
                  <div style={styles.upcomingHeader}>Other Scheduled Deadlines:</div>
                  {examInfo.all_exams.slice(1).map((ex) => (
                    <div key={ex.id} style={styles.upcomingItem}>
                      <span style={styles.upcomingTitle}>{ex.title}</span>
                      <span style={styles.upcomingDays}>{ex.days_remaining}d</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={styles.emptyExam}>
              <FaRegCalendarCheck style={styles.emptyExamIcon} />
              <p>No exams scheduled. Add an 'Exam' task to activate the countdown timer!</p>
            </div>
          )}
        </div>

        {/* Task Form Card */}
        <div className="glass-card" style={styles.formCard}>
          <div style={styles.cardHeader}>
            <FaPlusCircle style={{ color: "var(--primary)", fontSize: "1.1rem" }} />
            <h3 style={styles.cardTitle}>Add Study Task</h3>
          </div>
          
          <form onSubmit={handleCreateTask} style={styles.form}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">Task Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="e.g. Midterm Exam: Linear Algebra"
                className="form-input"
                style={styles.textInput}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">Description (Optional)</label>
              <input
                id="task-desc"
                type="text"
                placeholder="e.g. Study pages 40-75 and review PCA notes"
                className="form-input"
                style={styles.textInput}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div style={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" htmlFor="task-date">Date</label>
                <input
                  id="task-date"
                  type="date"
                  className="form-input"
                  style={styles.textInput}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" htmlFor="task-type">Task Category</label>
                <select
                  id="task-type"
                  className="form-input"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  style={styles.selectInput}
                  disabled={submitting}
                >
                  <option value="daily">Daily Study</option>
                  <option value="weekly">Weekly Goal</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary ${submitting ? "btn-disabled" : ""}`}
              style={styles.submitBtn}
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Save Task"}
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: Calendar Date Selector & Task Lists */}
      <div className="glass-card" style={styles.workspace}>
        <div style={styles.workspaceHeader}>
          <div style={styles.dateSelectorRow}>
            <FaCalendarAlt style={styles.workspaceIcon} />
            <h3 style={{ margin: 0, fontSize: "1.25rem" }}>Schedule Checklist</h3>
            <input
              type="date"
              className="form-input"
              value={viewDate}
              onChange={(e) => setViewDate(e.target.value)}
              style={styles.viewDatePicker}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Scanning scheduled list..." />
        ) : tasks.length > 0 ? (
          <div style={styles.taskList}>
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className="glass-card" 
                style={{
                  ...styles.taskCard,
                  borderColor: task.is_completed ? "var(--border-glass)" : "var(--primary-glow)"
                }}
              >
                <div style={styles.taskLeft} onClick={() => handleToggleComplete(task)}>
                  <button style={styles.checkBtn}>
                    {task.is_completed ? (
                      <FaCheckSquare style={{ color: "var(--success)" }} />
                    ) : (
                      <FaRegSquare style={{ color: "var(--text-muted)" }} />
                    )}
                  </button>
                  <div style={styles.taskInfo}>
                    <h4 style={{ 
                      ...styles.taskTextTitle,
                      textDecoration: task.is_completed ? "line-through" : "none",
                      color: task.is_completed ? "var(--text-muted)" : "var(--text-main)"
                    }}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p style={{ 
                        ...styles.taskTextDesc,
                        textDecoration: task.is_completed ? "line-through" : "none"
                      }}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div style={styles.taskRight}>
                  {task.plan_type === "weekly" ? (
                    <span className="badge badge-primary" style={styles.badge}>
                      <FaCalendarWeek style={{ marginRight: "4px" }} /> Weekly Goal
                    </span>
                  ) : (
                    <span className="badge badge-success" style={styles.badge}>
                      Daily Study
                    </span>
                  )}
                  <button 
                    style={styles.deleteBtn} 
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyWorkspace}>
            <FaRegCalendarCheck style={styles.emptyWorkspaceIcon} />
            <h4>No tasks scheduled for {viewDate === new Date().toISOString().split('T')[0] ? "today" : viewDate}</h4>
            <p>Write a task title and press 'Save Task' to populate this day's agenda.</p>
          </div>
        )}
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
  sideCol: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  examCard: {
    padding: "24px",
    textAlign: "left",
    transform: "none",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "16px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: "700",
  },
  examBody: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  countdownValue: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    border: "4px solid var(--border-glass)",
    borderTopColor: "var(--secondary)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0,0,0,0.15)",
    marginBottom: "16px",
  },
  countdownNumber: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "var(--secondary)",
    lineHeight: "1.1",
  },
  countdownUnit: {
    fontSize: "0.65rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
  },
  examTitle: {
    fontSize: "1.05rem",
    fontWeight: "700",
    color: "var(--text-main)",
    marginBottom: "4px",
  },
  examMeta: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    marginBottom: "16px",
  },
  upcomingList: {
    width: "100%",
    borderTop: "1px solid var(--border-glass)",
    paddingTop: "16px",
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  upcomingHeader: {
    fontSize: "0.78rem",
    fontWeight: "700",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    marginBottom: "4px",
  },
  upcomingItem: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.85rem",
  },
  upcomingTitle: {
    fontWeight: "600",
    color: "var(--text-main)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "80%",
  },
  upcomingDays: {
    color: "var(--secondary)",
    fontWeight: "700",
  },
  emptyExam: {
    textAlign: "center",
    color: "var(--text-muted)",
    padding: "16px 0",
  },
  emptyExamIcon: {
    fontSize: "2.2rem",
    marginBottom: "12px",
    opacity: 0.4,
  },
  formCard: {
    padding: "24px",
    textAlign: "left",
    transform: "none",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  textInput: {
    width: "100%",
    background: "rgba(0,0,0,0.15)",
  },
  selectInput: {
    width: "100%",
    background: "rgba(0,0,0,0.15)",
    cursor: "pointer",
  },
  formRow: {
    display: "flex",
    gap: "12px",
  },
  submitBtn: {
    width: "100%",
    padding: "12px",
    marginTop: "12px",
  },
  workspace: {
    padding: "32px",
    height: "fit-content",
    transform: "none",
    textAlign: "left",
  },
  workspaceHeader: {
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "16px",
    marginBottom: "24px",
  },
  dateSelectorRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  workspaceIcon: {
    color: "var(--primary)",
    fontSize: "1.2rem",
  },
  viewDatePicker: {
    marginLeft: "auto",
    padding: "8px 12px",
    background: "rgba(0,0,0,0.15)",
    border: "1px solid var(--border-glass)",
    borderRadius: "8px",
    color: "var(--text-main)",
    fontSize: "0.88rem",
    fontWeight: "600",
    outline: "none",
    cursor: "pointer",
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  taskCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    transform: "none",
    boxShadow: "none",
    transition: "var(--transition-fast)",
  },
  taskLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    cursor: "pointer",
    flexGrow: 1,
    maxWidth: "80%",
  },
  checkBtn: {
    background: "none",
    border: "none",
    fontSize: "1.2rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  taskInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    textAlign: "left",
  },
  taskTextTitle: {
    fontSize: "0.98rem",
    fontWeight: "700",
    margin: 0,
  },
  taskTextDesc: {
    fontSize: "0.82rem",
    color: "var(--text-muted)",
    margin: 0,
    lineHeight: "1.4",
  },
  taskRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  badge: {
    padding: "4px 8px",
    fontSize: "0.7rem",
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
  emptyWorkspace: {
    textAlign: "center",
    padding: "48px 24px",
    color: "var(--text-muted)",
  },
  emptyWorkspaceIcon: {
    fontSize: "3rem",
    marginBottom: "16px",
    opacity: 0.4,
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsivePlannerLayout = (mq) => {
    if (mq.matches) {
      styles.container.gridTemplateColumns = "1fr";
      styles.dateSelectorRow.flexDirection = "column";
      styles.dateSelectorRow.alignItems = "stretch";
      styles.viewDatePicker.marginLeft = "0";
      styles.viewDatePicker.marginTop = "10px";
    } else {
      styles.container.gridTemplateColumns = "1fr 2fr";
      styles.dateSelectorRow.flexDirection = "row";
      styles.dateSelectorRow.alignItems = "center";
      styles.viewDatePicker.marginLeft = "auto";
      styles.viewDatePicker.marginTop = "0";
    }
  };
  mediaQuery.addListener(applyResponsivePlannerLayout);
  applyResponsivePlannerLayout(mediaQuery);
}

export default StudyPlanner;
