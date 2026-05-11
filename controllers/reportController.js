const db = require("../config/db");

exports.saveReport = (req, res) => {
  const { user_id, finalScore, risk } = req.body;

  if (!user_id || !finalScore || !risk) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const sql = `
    INSERT INTO security_reports (user_id, final_score, risk_level)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [user_id, finalScore, risk], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Report saved successfully ✅"
    });
  });
};