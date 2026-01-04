const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // 1. Check if user exists
      let user = await User.findOne({ googleId: profile.id }) || await User.findOne({ email: profile.emails[0].value });

      // console.log("user: ",user);

      // 2. If not, create new Customer
      if (!user) {
        user = await User.create({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails[0].value,
          photo: profile.photos[0].value,
          role: 'customer' // Default role
        });
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

// Serialization is not needed for Stateless JWT, but Passport requires it logic sometimes
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));