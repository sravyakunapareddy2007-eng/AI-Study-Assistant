import React, { useState, useEffect } from "react";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from "recharts";
import { 
  FaChartBar, 
  FaAward, 
  FaFire, 
  FaCheckCircle, 
  FaFilePdf, 
  FaSync 
} from "react-icons/fa";

const ProgressAnalytics = () => {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const [progressRes, statsRes] = await Promise.all([
        api.get("/api/analytics/progress"),
        api.get("/api/analytics/dashboard")
      ]);

      setData(progressRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error("Error fetching progress analytics data:", err);
      setError("Failed to retrieve progress statistics.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Aggregating study logs and generating charts..." />;

  // Calculate task completion percentage
  const taskCompletionPct = stats?.total_tasks > 0 
    ? Math.round((stats.tasks_completed / stats.total_tasks) * 100)
    : 0;

  return (
    <div style={styles.container} className="page-transition">
      {/* Top Overview Cards */}
      <div style={styles.summaryRow}>
        <div className="glass-card" style={styles.summaryCard}>
          <FaFire style={{ ...styles.summaryIcon, color: "#ff6e40" }} />
          <div style={styles.summaryInfo}>
            <div style={styles.summaryValue}>{stats?.streak_count || 0} Days</div>
            <div style={styles.summaryLabel}>Study Streak</div>
          </div>
        </div>

        <div className="glass-card" style={styles.summaryCard}>
          <FaAward style={{ ...styles.summaryIcon, color: "var(--warning)" }} />
          <div style={styles.summaryInfo}>
            <div style={styles.summaryValue}>
              {stats?.avg_quiz_score ? `${stats.avg_quiz_score}%` : "N/A"}
            </div>
            <div style={styles.summaryLabel}>Average Quiz Score</div>
          </div>
        </div>

        <div className="glass-card" style={styles.summaryCard}>
          <FaCheckCircle style={{ ...styles.summaryIcon, color: "var(--success)" }} />
          <div style={styles.summaryInfo}>
            <div style={styles.summaryValue}>
              {stats?.tasks_completed} / {stats?.total_tasks} ({taskCompletionPct}%)
            </div>
            <div style={styles.summaryLabel}>Task Completion Rate</div>
          </div>
        </div>

        <div className="glass-card" style={styles.summaryCard}>
          <FaFilePdf style={{ ...styles.summaryIcon, color: "var(--secondary)" }} />
          <div style={styles.summaryInfo}>
            <div style={styles.summaryValue}>{stats?.total_pdfs} Uploaded</div>
            <div style={styles.summaryLabel}>Study Materials</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={styles.chartsGrid}>
        
        {/* Line Chart: Quiz Scores Progression */}
        <div className="glass-card" style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <FaAward style={styles.chartHeaderIcon} />
            <h3 style={styles.chartTitle}>Quiz Score Progression</h3>
          </div>
          
          <div style={styles.chartContainer}>
            {data?.quiz_performance && data.quiz_performance.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart 
                  data={data.quiz_performance}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-glass)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--bg-base)", 
                      borderColor: "var(--border-glass)",
                      color: "var(--text-main)",
                      borderRadius: "8px"
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score_pct" 
                    name="Score %"
                    stroke="var(--primary)" 
                    strokeWidth={3}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={styles.emptyChart}>
                <p>Generate and submit an AI quiz to track score progressions.</p>
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart: Weekly Study Activity */}
        <div className="glass-card" style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <FaChartBar style={styles.chartHeaderIcon} />
            <h3 style={styles.chartTitle}>Weekly Task Completion</h3>
          </div>
          
          <div style={styles.chartContainer}>
            {data?.weekly_activity && data.weekly_activity.some(d => d.tasks_assigned > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart 
                  data={data.weekly_activity}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-glass)" />
                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--bg-base)", 
                      borderColor: "var(--border-glass)",
                      color: "var(--text-main)",
                      borderRadius: "8px"
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: 'var(--text-main)' }} />
                  <Bar dataKey="tasks_assigned" name="Assigned Tasks" fill="var(--border-glass-focused)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="tasks_completed" name="Completed Tasks" fill="var(--success)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={styles.emptyChart}>
                <p>No study tasks assigned or completed in the last 7 days.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Topic Breakdown Table */}
      <div className="glass-card" style={styles.breakdownCard}>
        <div style={styles.chartHeader}>
          <FaFilePdf style={{ color: "var(--primary)", fontSize: "1.1rem" }} />
          <h3 style={styles.chartTitle}>Subject Completion Breakdown</h3>
        </div>

        {data?.topics_breakdown && data.topics_breakdown.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Study Document</th>
                  <th style={styles.th}>Total Flashcards</th>
                  <th style={styles.th}>Learned Cards</th>
                  <th style={styles.th}>Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {data.topics_breakdown.map((topic, i) => (
                  <tr key={i} style={styles.tr}>
                    <td style={styles.tdTitle}>{topic.file_name}</td>
                    <td style={styles.tdVal}>{topic.total_cards}</td>
                    <td style={styles.tdVal}>{topic.learned_cards}</td>
                    <td style={styles.tdVal}>
                      <div style={styles.progressRow}>
                        <div style={styles.progressBarBg}>
                          <div 
                            style={{ 
                              ...styles.progressBarFill, 
                              width: `${topic.completion_pct}%` 
                            }} 
                          />
                        </div>
                        <span style={styles.progressPctText}>{Math.round(topic.completion_pct)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.emptyBreakdown}>
            <p>Upload files and generate flashcards to see topic-level retention analytics.</p>
          </div>
        )}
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
  summaryRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
  },
  summaryCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px 24px",
    transform: "none",
  },
  summaryIcon: {
    fontSize: "2.2rem",
  },
  summaryInfo: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  summaryValue: {
    fontSize: "1.25rem",
    fontWeight: "800",
    color: "var(--text-main)",
  },
  summaryLabel: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    fontWeight: "600",
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "28px",
  },
  chartCard: {
    padding: "28px",
    transform: "none",
    textAlign: "left",
  },
  chartHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "20px",
  },
  chartHeaderIcon: {
    color: "var(--primary)",
    fontSize: "1.1rem",
  },
  chartTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: "700",
  },
  chartContainer: {
    width: "100%",
    minHeight: "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChart: {
    color: "var(--text-muted)",
    fontSize: "0.9rem",
    textAlign: "center",
    padding: "40px",
  },
  breakdownCard: {
    padding: "28px",
    transform: "none",
    textAlign: "left",
  },
  tableContainer: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.92rem",
  },
  th: {
    borderBottom: "2px solid var(--border-glass-focused)",
    padding: "12px 16px",
    textAlign: "left",
    fontWeight: "700",
    color: "var(--text-muted)",
  },
  tr: {
    borderBottom: "1px solid var(--border-glass)",
  },
  tdTitle: {
    padding: "16px",
    fontWeight: "700",
    color: "var(--text-main)",
  },
  tdVal: {
    padding: "16px",
    color: "var(--text-muted)",
  },
  progressRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    width: "200px",
  },
  progressBarBg: {
    flexGrow: 1,
    height: "6px",
    background: "var(--border-glass-focused)",
    borderRadius: "3px",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    background: "var(--success)",
    borderRadius: "3px",
  },
  progressPctText: {
    fontSize: "0.85rem",
    fontWeight: "700",
    color: "var(--text-main)",
    width: "40px",
  },
  emptyBreakdown: {
    color: "var(--text-muted)",
    textAlign: "center",
    padding: "20px 0",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveChartsLayout = (mq) => {
    if (mq.matches) {
      styles.summaryRow.gridTemplateColumns = "1fr 1fr";
      styles.chartsGrid.gridTemplateColumns = "1fr";
    } else {
      styles.summaryRow.gridTemplateColumns = "repeat(4, 1fr)";
      styles.chartsGrid.gridTemplateColumns = "repeat(2, 1fr)";
    }
  };
  mediaQuery.addListener(applyResponsiveChartsLayout);
  applyResponsiveChartsLayout(mediaQuery);
}

export default ProgressAnalytics;
