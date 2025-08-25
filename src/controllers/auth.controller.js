const jwt = require('jsonwebtoken');
const Station = require('../models/station.model');

// Register new station
exports.register = async (req, res) => {
  try {
    const { stationName, frequency, userName, email, password } = req.body;

    // Check if email already exists
    const existingStation = await Station.findOne({ email });
    if (existingStation) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create new station
    const station = new Station({
      stationName,
      frequency,
      userName,
      email,
      password
    });

    await station.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: station._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: 'Station registered successfully',
      token,
      station: {
        id: station._id,
        stationName: station.stationName,
        frequency: station.frequency,
        userName: station.userName,
        email: station.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// Login station
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find station by email
    const station = await Station.findOne({ email });
    if (!station) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await station.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: station._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login successful',
      token,
      station: {
        id: station._id,
        stationName: station.stationName,
        frequency: station.frequency,
        userName: station.userName,
        email: station.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// Get current station profile
exports.getProfile = async (req, res) => {
  try {
    const station = req.station;
    res.json({
      station: {
        id: station._id,
        stationName: station.stationName,
        frequency: station.frequency,
        userName: station.userName,
        email: station.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get profile', error: error.message });
  }
}; 