import { useState, useEffect } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import "./Dashboard.css";

const API = "http://localhost:8000/api";

function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(`${API}/analytics`);
      console.log("Analytics response:", res.data);
      setAnalytics(res.data);
    } catch (err) {
      console.error("Error fetching analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (!analytics) return <div className="error">Failed to load analytics</div>;

  const riskData = [
    { name: "High Risk", value: analytics.high_risk_count, fill: "#ef4444" },
    { name: "Medium Risk", value: analytics.medium_risk_count, fill: "#f59e0b" },
    { name: "Low Risk", value: analytics.low_risk_count, fill: "#10b981" },
  ];

  const caseData = [
    { name: "Active", value: analytics.active_cases },
    { name: "Resolved", value: analytics.resolved_cases },
  ];

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Total Borrowers</div>
          <div className="metric-value">{analytics.total_borrowers}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Outstanding</div>
          <div className="metric-value">
            ${analytics.total_outstanding.toFixed(2)}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Average Balance</div>
          <div className="metric-value">
            ${analytics.average_balance.toFixed(2)}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">High Risk Count</div>
          <div className="metric-value" style={{ color: "#ef4444" }}>
            {analytics.high_risk_count}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h2>Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                dataKey="value"
              >
                {riskData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Cases Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={caseData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
