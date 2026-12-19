const logService = require('./logs.service');

const getLogs = async (req, res) => {
  const { logs, total, page, limit } = await logService.getLogs(req.query);
  res.status(200).json({
    status: 'success',
    results: logs.length,
    total,
    page,
    limit,
    data: { logs },
  });
};

const clearLogs = async (req, res) => {
  const deletedCount = await logService.clearLogs();
  res.status(200).json({
    status: 'success',
    message: `Cleared ${deletedCount} logs`,
  });
};

module.exports = {
  getLogs,
  clearLogs,
};
