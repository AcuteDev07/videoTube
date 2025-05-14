const express = require("express");
const router = express.Router();
const { verifyJWT } = require("../middleware/auth");
const {
  register, login, logout, refreshAccessToken, getMe, changePassword,
} = require("../controllers/auth.controller");

router.post("/register", register);
router.post("/login", login);
router.post("/refresh-token", refreshAccessToken);

// Protected
router.use(verifyJWT);
router.post("/logout", logout);
router.get("/me", getMe);
router.patch("/change-password", changePassword);

module.exports = router;
