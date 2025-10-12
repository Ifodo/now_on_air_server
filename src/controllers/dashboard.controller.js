const Program = require('../models/program.model');
const OAP = require('../models/oap.model');
const Media = require('../models/media.model');

exports.getDashboardSummary = async (req, res) => {
  try {
    const stationId = req.station._id;

    const [programsCount, oapsCount, mediaCount] = await Promise.all([
      Program.countDocuments({ station: stationId }),
      OAP.countDocuments({ station: stationId }),
      Media.countDocuments({ station: stationId })
    ]);

    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                       now.getMinutes().toString().padStart(2, '0');
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = daysOfWeek[now.getDay()];

    const nowOnAir = await Program.findOne({
      station: stationId,
      days: currentDay,
      'duration.start': { $lte: currentTime },
      'duration.end': { $gt: currentTime }
    })
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName realName picture');

    // Find up next
    let upNext = await Program.findOne({
      station: stationId,
      days: currentDay,
      'duration.start': { $gt: currentTime }
    })
      .sort('duration.start')
      .populate('thumbnail', 'path')
      .populate('oaps', 'oapName realName picture');

    if (!upNext) {
      // If none later today, look at first program of next day
      const nextDay = daysOfWeek[(now.getDay() + 1) % 7];
      upNext = await Program.findOne({
        station: stationId,
        days: nextDay
      })
        .sort('duration.start')
        .populate('thumbnail', 'path')
        .populate('oaps', 'oapName realName picture');
    }

    res.json({
      counts: {
        programs: programsCount,
        oaps: oapsCount,
        media: mediaCount
      },
      nowOnAir: nowOnAir || null,
      upNext: upNext || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get dashboard summary', error: error.message });
  }
}; 