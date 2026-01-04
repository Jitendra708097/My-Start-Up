const jwt = require('jsonwebtoken');

const generateToken = async (user) => {
  const token = jwt.sign({ _id: user._id, email: user.email, name: user.name, role: user.role },
     process.env.JWT_SECRET, 
     { expiresIn: '7 days' });
  
  return token;
};

module.exports = generateToken;