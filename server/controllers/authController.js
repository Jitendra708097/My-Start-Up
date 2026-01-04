const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');
const Token = require('../models/Token');

const googleCallback = async (req, res) => {
  // Passport puts the user in req.user
  // console.log('Google Auth Callback User:', req.user);
  const token = await generateToken(req.user._id);
  // console.log('Generated Token:', token);

  // Set Cookie
  res.cookie('token', token, { 
    maxAge: 1000*60*60*24*30,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  // Redirect to frontend with token as query parameter
  // Frontend AuthSuccess page will read it and store in Redux
  res.redirect(`${'http://localhost:5173'}/auth-success?token=${token}`);
};

// Staff Login (For Phase 2, but implemented now)
const staffLogin = async (req, res) => {
  const { email, password } = req.body;
  console.log("Staff Login attempt for ID: ", email);
  console.log("Password received: ", password ? 'Yes' : 'No');
  try {
    const user = await User.findOne({ staffId: email });
    if (!user){ 
      return res.status(401).json({ message: "Invalid ID" });
    }
    console.log("User found: ", user);

    // const isMatch = await bcrypt.compare(password, user.password);
    // if (!isMatch){
    //    return res.status(401).json({ message: "Invalid Password" });
    // }

    const token = await generateToken(user._id);
    res.json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Staff forgot password
const forgotPassword = async (req, res) => {
    try {
        // 1. Find the user by email
        const user = await User.findOne({ staffId: req.body.email });
        if (!user) {
            // To prevent email enumeration, send a generic success message
            return res.status(200).send("If a user with that email exists, a password reset link has been sent.");
        }
        console.log("user: debugging ",user);

        // 2. Find and delete any existing token for this user
        let token = await Token.findOne({ userId: user._id });
        console.log("token: debugging ",token);
        if (token) {
            await Token.findOneAndDelete({ _id: token._id });
        }

        console.log("user: ",user);
        // 3. Generate a new secure random token
        const resetToken = crypto.randomBytes(32).toString('hex');
        console.log("resettoken: ",resetToken);
        // 4. Create and save the new token in the database
        await new Token({
            userId: user._id,
            token: resetToken,
        }).save();

        // 5. Construct the password reset link for the frontend
        const link = `${process.env.CLIENT_URL}/reset-password/${resetToken}/${user._id}`;
        
        // 6. Send the email
        await sendEmail({
            emailId: user.staffId,
            subject: "Password Reset Request",
            message: `To reset your password, please click the following link: \n\n${link}`
        });

        res.status(200).send("Password reset link sent to your email account.");

    } catch (error) {
        console.error(error);
        res.status(500).send("An error occurred on the server.");
    }
}

// Staff reset password
const resetPassword = async (req, res) => {
    try {
        console.log("Reset Password invoked with params:", req.params);
        console.log("Request body:", req.body);
        const { newPassword } = req.body;
        
        // 1. Find the user and the token
        const user = await User.findById({_id: req.params.userId});
        if (!user) {
            return res.status(400).send("Invalid link or user does not exist.");
        }

        console.log("Found user:", user);
        const token = await Token.findOne({
            userId: user._id,
            token: req.params.token,
        });

        if (!token) {
            return res.status(400).send("Invalid link or token has expired.");
        }

        console.log("Found valid token:", token);
        // 2. Hash the new password
        const password = newPassword;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Update the user's password
        user.password = hashedPassword;
        await user.save();

        // 4. Delete the token so it cannot be used again
        await token.deleteOne();

        res.status(200).send("Password has been reset successfully.");
        console.log("Password reset successful for user:", user.staffId);

    } catch (error) {
        console.error(error);
        res.status(500).send("An error occurred on the server.");
    }
}

//  Logout
const logout =  async (req, res) => {
  try {
    const token = req.token || (req.cookies && req.cookies.token);
    if (!token) {
      return res.status(200).json({ message: 'No active session' });
    }

    // Decode token to get expiration
    const decoded = jwt.decode(token) || {};
    const expiresIn = (decoded.exp || 0) - Math.floor(Date.now() / 1000);

    if (expiresIn > 0) {
      // CRITICAL FIX: Add to Redis blacklist with correct key format
      try {
        await redisClient.set(`blacklist:${token}`, '1', { EX: expiresIn });
        // console.log('Token added to blacklist');
      } catch (redisErr) {
        console.error('Redis blacklist failed:', redisErr.message || redisErr);
        // Continue logout even if Redis fails
      }
    }

    // Clear cookie on client
    res.clearCookie('token', { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.json({ 
      success: true,
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Logout failed',
      error: error.message 
    });
  }
};

module.exports = { googleCallback, staffLogin, logout, resetPassword, forgotPassword };