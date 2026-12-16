const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { passport, initGoogle } = require("../config/passport");
const User = require("../models/user");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { sendVerificationEmail } = require("../config/mailer");

const router = express.Router();

// Initialize Google strategy once at module load
initGoogle();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
});

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields required" });
    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already in use" });
    const user = new User({ name, email, password });
    const token = user.generateVerifyToken();
    await user.save();
    try {
      await sendVerificationEmail(email, name, token);
    } catch (mailErr) {
      console.error("Email send failed:", mailErr.message);
    }
    res.status(201).json({ message: "Registration successful! Please check your email to verify your account." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/verify/:token
router.get("/verify/:token", async (req, res) => {
  try {
    const user = await User.findOne({
      verifyToken: req.params.token,
      verifyTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "Invalid or expired verification link." });
    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpiry = undefined;
    await user.save();
    res.json({ message: "Email verified successfully! You can now log in.", verified: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password || !(await user.comparePassword(password)))
      return res.status(401).json({ message: "Invalid credentials" });
    if (!user.isVerified)
      return res.status(403).json({ message: "Please verify your email before logging in.", unverified: true });
    res.json({ token: signToken(user._id), user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/resend-verification
router.post("/resend-verification", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No account with that email." });
    if (user.isVerified) return res.status(400).json({ message: "Email already verified." });
    const token = user.generateVerifyToken();
    await user.save();
    await sendVerificationEmail(email, user.name, token);
    res.json({ message: "Verification email resent. Please check your inbox." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => {
  res.json({ user: userPayload(req.user) });
});

// GET /api/auth/avatar-proxy?url=...
router.get("/avatar-proxy", async (req, res) => {
  const { url } = req.query;
  if (!url || !url.startsWith("https://lh3.googleusercontent.com")) {
    return res.status(400).json({ message: "Invalid URL" });
  }
  try {
    const https = require("https");
    https.get(url, (imgRes) => {
      res.setHeader("Content-Type", imgRes.headers["content-type"] || "image/jpeg");
      res.setHeader("Cache-Control", "public, max-age=86400");
      imgRes.pipe(res);
    }).on("error", () => res.status(502).send());
  } catch {
    res.status(502).send();
  }
});

// PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, email, password, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name.trim();
    if (email && email !== user.email) {
      if (await User.findOne({ email, _id: { $ne: user._id } }))
        return res.status(409).json({ message: "Email already in use" });
      user.email = email.trim();
    }
    if (newPassword) {
      if (user.password && !password)
        return res.status(400).json({ message: "Current password required" });
      if (user.password && !(await user.comparePassword(password)))
        return res.status(401).json({ message: "Current password incorrect" });
      user.password = newPassword;
    }

    await user.save();
    res.json({ token: signToken(user._id), user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/avatar
router.post("/avatar", protect, upload.single("avatar"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    );
    res.json({ token: signToken(user._id), user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/google
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));

// GET /api/auth/google/callback
router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", { session: false }, (err, user) => {
    if (err) {
      console.error("Google auth error:", err.message || err);
      return res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/login?error=google`);
    }
    if (!user) {
      console.error("Google auth: no user returned");
      return res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/login?error=google`);
    }
    try {
      const token = signToken(user._id);
      const userStr = encodeURIComponent(JSON.stringify(userPayload(user)));
      console.log("Google login success for:", user.email);
      res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/oauth?token=${token}&user=${userStr}`);
    } catch (e) {
      console.error("Google token error:", e);
      res.redirect(`${process.env.CLIENT_URL || "http://localhost:5173"}/login?error=google`);
    }
  })(req, res, next);
});

module.exports = router;
