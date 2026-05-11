const express = require("express");
const router = express.Router();

const { saveReport } = require("../controllers/reportController");

router.post("/save-report", saveReport);

module.exports = router;