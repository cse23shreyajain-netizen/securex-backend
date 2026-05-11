const express = require("express");
const router = express.Router();

const {
  checkPassword,
  checkEmailBreach,
  checkDevice,
  checkPhishing,
  checkHabits,
  getFinalScore
} = require("../controllers/securityController");

router.post("/check-password", checkPassword);
router.post("/check-email", checkEmailBreach);
router.get("/check-device", checkDevice);
router.post("/check-phishing", checkPhishing);
router.post("/check-habits", checkHabits);
router.post("/final-score", getFinalScore);

module.exports = router;