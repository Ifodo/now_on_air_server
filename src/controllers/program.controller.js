const Program = require('../models/program.model');
const Station = require('../models/station.model');

// Create new program
exports.createProgram = async (req, res) => {
  try {
    const program = new Program({
      ...req.body,
      station: req.station._id
    });

    await program.save();

    const populated = await Program.findById(program._id)
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName realName picture');

    res.status(201).json({
      message: 'Program created successfully',
      program: populated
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
      .populate('oaps', 'oapName realName picture')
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
      .populate('oaps', 'oapName realName picture')
      .sort('duration.start');

    res.json({ programs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get programs', error: error.message });
  }
};

// Get current on-air program (Public endpoint - uses stationName query param)
exports.getNowOnAir = async (req, res) => {
  try {
    const { stationName } = req.query;

    // Validate stationName parameter
    if (!stationName) {
      return res.status(400).json({ message: 'Station name is required' });
    }

    // Find station by name
    const station = await Station.findOne({ stationName: stationName.trim() });

    if (!station) {
      return res.status(404).json({ message: 'Station not found' });
    }

    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                       now.getMinutes().toString().padStart(2, '0');
    const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];

    const program = await Program.findOne({
      station: station._id,
      days: currentDay,
      'duration.start': { $lte: currentTime },
      'duration.end': { $gt: currentTime }
    }).populate('thumbnail', 'path')
      .populate('oaps', 'oapName realName picture');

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
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName realName picture');

    if (!nextProgram) {
      // If no next program today, get first program of next day
      const nextDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][(now.getDay() + 1) % 7];
      const tomorrowFirstProgram = await Program.findOne({
        station: req.station._id,
        days: nextDay
      })
        .sort('duration.start')
        .populate('thumbnail', 'path')
        .populate('oaps', 'oapName realName picture');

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
    ).populate('thumbnail', 'path')
     .populate('oaps', 'oapName realName picture');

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

// Combined now-and-next summary
exports.getNowAndNextSummary = async (req, res) => {
  try {
    const stationId = req.station._id;
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                       now.getMinutes().toString().padStart(2, '0');
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = daysOfWeek[now.getDay()];

    const buildImageUrl = (mediaDoc) => {
      if (!mediaDoc || !mediaDoc.path) return null;
      return `${req.protocol}://${req.get('host')}${mediaDoc.path.startsWith('/') ? '' : '/'}${mediaDoc.path}`;
    };

    const nowOnAir = await Program.findOne({
      station: stationId,
      days: currentDay,
      'duration.start': { $lte: currentTime },
      'duration.end': { $gt: currentTime }
    })
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName');

    let upNext = await Program.findOne({
      station: stationId,
      days: currentDay,
      'duration.start': { $gt: currentTime }
    })
      .sort('duration.start')
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName');

    if (!upNext) {
      const nextDay = daysOfWeek[(now.getDay() + 1) % 7];
      upNext = await Program.findOne({
        station: stationId,
        days: nextDay
      })
        .sort('duration.start')
        .populate('thumbnail', 'path')
        .populate('oaps', 'oapName');
    }

    const formatProgram = (p) => {
      if (!p) return null;
      return {
        programName: p.programName,
        duration: p.duration,
        oaps: Array.isArray(p.oaps) ? p.oaps.map(o => o.oapName) : [],
        image: buildImageUrl(p.thumbnail)
      };
    };

    res.json({
      nowOnAir: formatProgram(nowOnAir),
      upNext: formatProgram(upNext)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get now-and-next summary', error: error.message });
  }
}; 