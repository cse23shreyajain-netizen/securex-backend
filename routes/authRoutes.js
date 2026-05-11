const express =
  require("express");

const router =
  express.Router();

const {

  signup,

  login,

  deleteAccount,

} = require(
  "../controllers/authController"
);

// ======================
// AUTH ROUTES
// ======================

// REGISTER

router.post(
  "/signup",
  signup
);

// LOGIN

router.post(
  "/login",
  login
);

// DELETE ACCOUNT

router.post(
  "/delete-account",
  deleteAccount
);

module.exports =
  router;