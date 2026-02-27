const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User } = require('../models');

function configurePassport(passport) {
  // Serialize user to store in session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findByPk(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  // Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Find or create user based on Google profile
        let user = await User.findOne({ where: { googleId: profile.id } });
        
        if (!user) {
          // Create new user
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails?.[0]?.value || '',
            image: profile.photos?.[0]?.value || ''
          });
        } else {
          // Update existing user info
          user.name = profile.displayName;
          user.email = profile.emails?.[0]?.value || user.email;
          user.image = profile.photos?.[0]?.value || user.image;
          await user.save();
        }
        
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }));
  } else {
    console.warn('Google OAuth credentials not configured. Auth will be disabled.');
  }
}

module.exports = configurePassport;
