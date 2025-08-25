const Program = require('../models/program.model');

// Create new program
exports.createProgram = async (req, res) => {
  try {
    const program = new Program({
      ...req.body,
      station: req.station._id
    });

    await program.save();

    res.status(201).json({
      message: 'Program created successfully',
      program
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create program', error: error.message });
  }
};

// Get all programs for station
exports.getPrograms = async (req, res) => {
  try {
    const programs = await Program.find({ station: req.station._id })
      .populate('thumbnail', 'path')
      .sort('duration.start');

    res.json({ programs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get programs', error: error.message });
  }
};

// Get programs by day
exports.getProgramsByDay = async (req, res) => {
  try {
    const { day } = req.params;
    const programs = await Program.find({
      station: req.station._id,
      days: day
    })
      .populate('thumbnail', 'path')
      .sort('duration.start');

    res.json({ programs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get programs', error: error.message });
  }
};

// Get current on-air program
exports.getNowOnAir = async (req, res) => {
  try {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                       now.getMinutes().toString().padStart(2, '0');
    const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];

    const program = await Program.findOne({
      station: req.station._id,
      days: currentDay,
      'duration.start': { $lte: currentTime },
      'duration.end': { $gt: currentTime }
    }).populate('thumbnail', 'path');

    if (!program) {
      return res.json({ message: 'No program currently on air' });
    }

    res.json({ program });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get current program', error: error.message });
  }
};

// Get up next program
exports.getUpNext = async (req, res) => {
  try {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                       now.getMinutes().toString().padStart(2, '0');
    const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];

    const nextProgram = await Program.findOne({
      station: req.station._id,
      days: currentDay,
      'duration.start': { $gt: currentTime }
    })
      .sort('duration.start')
      .populate('thumbnail', 'path');

    if (!nextProgram) {
      // If no next program today, get first program of next day
      const nextDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][(now.getDay() + 1) % 7];
      const tomorrowFirstProgram = await Program.findOne({
        station: req.station._id,
        days: nextDay
      })
        .sort('duration.start')
        .populate('thumbnail', 'path');

      if (!tomorrowFirstProgram) {
        return res.json({ message: 'No upcoming programs scheduled' });
      }

      return res.json({ program: tomorrowFirstProgram });
    }

    res.json({ program: nextProgram });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get next program', error: error.message });
  }
};

// Update program
exports.updateProgram = async (req, res) => {
  try {
    const program = await Program.findOneAndUpdate(
      { _id: req.params.id, station: req.station._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('thumbnail', 'path');

    if (!program) {
      return res.status(404).json({ message: 'Program not found' });
    }

    res.json({
      message: 'Program updated successfully',
      program
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update program', error: error.message });
  }
};

// Delete program
exports.deleteProgram = async (req, res) => {
  try {
    const program = await Program.findOneAndDelete({
      _id: req.params.id,
      station: req.station._id
    });

    if (!program) {
      return res.status(404).json({ message: 'Program not found' });
    }

    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete program', error: error.message });
  }
}; 