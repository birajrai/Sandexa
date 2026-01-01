const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const config = require('../config');

passport.use(new GitHubStrategy({
  clientID: config.github.clientID,
  clientSecret: config.github.clientSecret,
  callbackURL: config.github.callbackURL
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ githubId: profile.id });
    
    // Get email from profile, or use fallback
    const email = profile.emails && profile.emails[0] && profile.emails[0].value 
      ? profile.emails[0].value 
      : `${profile.username}@github.local`;
    
    if (user) {
      // Update user info
      user.username = profile.username;
      user.displayName = profile.displayName || profile.username;
      user.email = email;
      user.avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : '';
      await user.save();
      return done(null, user);
    } else {
      // Create new user
      user = new User({
        githubId: profile.id,
        username: profile.username,
        displayName: profile.displayName || profile.username,
        email: email,
        avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : ''
      });
      await user.save();
      return done(null, user);
    }
  } catch (error) {
    return done(error, null);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;

