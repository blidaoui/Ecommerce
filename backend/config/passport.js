const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/user");

let initialized = false;

function initGoogle() {
  if (initialized) return;
  if (!process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID === "your_google_client_id") {
    console.warn("Google OAuth not configured");
    return;
  }
  initialized = true;
  console.log("Initializing Google strategy with callback:", process.env.GOOGLE_CALLBACK_URL);

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:3001/api/auth/google/callback",
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("Google profile received:", profile.id, profile.emails?.[0]?.value);
          let user = await User.findOne({ googleId: profile.id });
          if (!user) {
            user = await User.findOne({ email: profile.emails[0].value });
            if (user) {
              user.googleId = profile.id;
              if (!user.avatar) user.avatar = profile.photos[0]?.value || "";
              await user.save();
            } else {
              user = await User.create({
                name: profile.displayName,
                email: profile.emails[0].value,
                googleId: profile.id,
                avatar: profile.photos[0]?.value || "",
                isVerified: true,
              });
            }
          } else if (!user.avatar && profile.photos[0]?.value) {
            user.avatar = profile.photos[0].value;
            await user.save();
          }
          console.log("Google user found/created:", user._id);
          done(null, user);
        } catch (err) {
          console.error("Google strategy error:", err.message);
          done(err, null);
        }
      }
    )
  );
}

module.exports = { passport, initGoogle };
