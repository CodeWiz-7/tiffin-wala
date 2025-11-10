const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config');
const Admin = require('../models/admin');

// Middleware to check if the user is authenticated
exports.isAuthenticated = async (req, res, next) => {
  try {
    // Get token from authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.' 
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, jwtSecret);
    
    // Check if admin still exists
    const admin = await Admin.findByPk(decoded.id);
    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token. User not found.' 
      });
    }
    
    // Attach admin to request object
    req.admin = {
      id: admin.id,
      username: admin.username
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid token.' 
    });
  }
};