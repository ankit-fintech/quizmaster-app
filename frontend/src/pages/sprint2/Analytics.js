// Sprint 2 — US-10: Student views their score trend as a line chart

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import api from "../../api/axios";

export default function Analytics() {
  const [chartData,       setChartData]       = useState([]);
  const [subjectAverages, setSubjectAverages] = useState([]);
  const [loading,         setLoading]         = useState(true);

  useEffect(() => {
    api.get("/analytics/my-performance")
      .then((res) => { setChartData(res.data.chartData); setSubjectAverages(res.data.subjectAverages); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Loading analytics...</p></div>;

  return (
    <div className="container">
      <h2>📈 My Performance</h2>

      {chartData.length === 0 ? (
        <div className="card"><p>No data yet — attempt some quizzes first and come back here!</p></div>
      ) : (
        <>
          {/* LINE CHART: score trend over time */}
          <div className="card">
            <h3>Score Trend Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 70 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="quizTitle" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} interval={0} />
                <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend />
                <Line type="monotone" dataKey="percentage" name="Score %" stroke="#2e75b6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* SUBJECT AVERAGES TABLE */}
          <div className="card">
            <h3>Average Score by Subject</h3>
            <table className="simple-table">
              <thead>
                <tr><th>Subject</th><th>Average</th><th>Status</th></tr>
              </thead>
              <tbody>
                {subjectAverages.sort((a, b) => a.averagePercentage - b.averagePercentage).map((s, i) => (
                  <tr key={i}>
                    <td>{s.subject}</td>
                    <td>{s.averagePercentage}%</td>
                    <td>
                      {s.averagePercentage < 60  ? "⚠️ Needs work"     :
                       s.averagePercentage < 80  ? "👍 Getting there"  : "✅ Strong"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
