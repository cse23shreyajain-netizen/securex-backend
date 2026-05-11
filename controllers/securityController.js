// ================= PASSWORD CHECKER =================

exports.checkPassword = (req, res) => {
  const { password, previousPassword } = req.body;

  let score = 0;
  let suggestions = [];
  let strength = "Weak";

  // 🔴 Reuse check
  if (previousPassword && password === previousPassword) {
    return res.json({
      reused: true,
      message: "You are using the same password ❌",
    });
  }

  // 🔹 Strength checks
  if (password.length >= 8) score += 20;
  else suggestions.push("Use at least 8 characters");

  if (/[A-Z]/.test(password)) score += 20;
  else suggestions.push("Add uppercase letter");

  if (/[a-z]/.test(password)) score += 20;
  else suggestions.push("Add lowercase letter");

  if (/[0-9]/.test(password)) score += 20;
  else suggestions.push("Add numbers");

  if (/[@$!%*?&]/.test(password)) score += 20;
  else suggestions.push("Add special character (@, $, !, etc)");

  // 🔹 Strength level
  if (score >= 80) strength = "Strong";
  else if (score >= 50) strength = "Medium";

  const needImprovement = strength !== "Strong";

  res.json({
    strength,
    score,
    suggestions,
    needImprovement,
    message:
      strength === "Strong"
        ? "Password is strong ✅"
        : "Password is weak, please improve ❌",
  });
};



// ================= EMAIL BREACH CHECKER =================

exports.checkEmailBreach = (req, res) => {
  const { email } = req.body;

  const breachedEmails = [
    "test@gmail.com",
    "admin@gmail.com",
    "123@gmail.com",
  ];

  const breached = breachedEmails.includes(email.toLowerCase());

  const score = breached ? 0 : 25;

  res.json({
    breached,
    score,
    message: breached
      ? "Email found in data breach ❌"
      : "Email is safe ✅",
  });
};



// ================= DEVICE / IP CHECK (UPDATED) =================

exports.checkDevice = (req, res) => {
  const ip =
    req.ip ||
    req.connection.remoteAddress ||
    req.headers["x-forwarded-for"] ||
    "Unknown IP";

  const userAgent = req.headers["user-agent"] || "";

  let device = "Unknown Browser";
  let os = "Unknown OS";

  // 🔹 Detect OS
  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac")) os = "MacOS";
  else if (userAgent.includes("Linux")) os = "Linux";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iPhone")) os = "iOS";

  // 🔹 Detect Browser
  if (userAgent.includes("Chrome")) device = "Chrome";
  else if (userAgent.includes("Firefox")) device = "Firefox";
  else if (userAgent.includes("Safari")) device = "Safari";
  else if (userAgent.includes("Edge")) device = "Edge";

  const safe = true;
  const score = 25;

  res.json({
    ip,
    device,
    os,
    safe,
    score,
    message: "Device looks normal ✅",
  });
};

// ================= PHISHING CHECK =================

exports.checkPhishing = (req, res) => {
  const { text } = req.body;

  let phishing = false;
  let reasons = [];
  let score = 25;

  if (!text) {
    return res.status(400).json({ message: "Please provide text or URL" });
  }

  const lowerText = text.toLowerCase();

  // 🔴 Check suspicious keywords
  const keywords = ["urgent", "verify", "click here", "login now", "bank", "password"];

  keywords.forEach((word) => {
    if (lowerText.includes(word)) {
      phishing = true;
      reasons.push(`Suspicious keyword: ${word}`);
    }
  });

  // 🔴 Check fake domain patterns
  if (lowerText.includes("paypa1") || lowerText.includes("g00gle")) {
    phishing = true;
    reasons.push("Suspicious domain spelling");
  }

  // 🔴 Check HTTP (not HTTPS)
  if (lowerText.startsWith("http://")) {
    phishing = true;
    reasons.push("Uses insecure HTTP link");
  }

  // 🔹 Adjust score
  if (phishing) score = 0;

  res.json({
    phishing,
    score,
    reasons,
    message: phishing
      ? "This looks like phishing ❌"
      : "Looks safe ✅",
  });
};

// ================= HABITS + CAUTIONS =================

exports.checkHabits = (req, res) => {
  const {
    has2FA,
    reusePassword,
    publicWifi,
    passwordScore,
    breached,
    phishing
  } = req.body;

  let score = 25;
  let staticTips = [];
  let dynamicTips = [];

  // 🔹 Static tips (always)
  staticTips.push("Enable 2FA for better security");
  staticTips.push("Avoid using public WiFi");
  staticTips.push("Use strong and unique passwords");

  // 🔴 Habit-based scoring
  if (!has2FA) {
    score -= 10;
    dynamicTips.push("You are not using 2FA ❌");
  }

  if (reusePassword) {
    score -= 10;
    dynamicTips.push("You are reusing passwords ❌");
  }

  if (publicWifi) {
    score -= 5;
    dynamicTips.push("Using public WiFi is risky ⚠️");
  }

  // 🔴 Dynamic tips from previous steps

  if (passwordScore < 60) {
    dynamicTips.push("Your password is weak, improve it ❌");
  }

  if (breached) {
    dynamicTips.push("Your email was found in a breach ❌");
  }

  if (phishing) {
    dynamicTips.push("You may be vulnerable to phishing attacks ❌");
  }

  // 🔒 Clamp score
  if (score < 0) score = 0;

  res.json({
    score,
    staticTips,
    dynamicTips,
    message: "Security habits evaluated",
  });
};

// ================= FINAL SCORE =================

exports.getFinalScore = (req, res) => {
  const {
    passwordScore,
    breachScore,
    deviceScore,
    phishingScore,
    habitsScore,
    dynamicTips = []
  } = req.body;

  // 🔹 Weighted scoring
  let finalScore =
    passwordScore * 0.4 +
    breachScore +
    deviceScore +
    phishingScore +
    habitsScore;

  // 🔒 Clamp score
  if (finalScore > 100) finalScore = 100;
  if (finalScore < 0) finalScore = 0;

  finalScore = Math.round(finalScore);

  // 🔹 Risk level
  let risk = "Low";
  if (finalScore < 50) risk = "High";
  else if (finalScore < 80) risk = "Medium";

  // 🔹 Suggestions (top 3 only)
  const suggestions = dynamicTips.slice(0, 3);

  res.json({
    finalScore,
    risk,
    suggestions,
    message: "Final security report generated",
  });
};