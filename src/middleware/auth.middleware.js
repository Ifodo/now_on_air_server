const jwt = require('jsonwebtoken');
const Station = require('../models/station.model');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const station = await Station.findOne({ _id: decoded.id });

    if (!station) {
      return res.status(401).json({ message: 'Authentication failed' });
    }

    req.station = station;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};

module.exports = auth; 