const Log = require('./logs.model');

class LogService {
  async createLog({ level = 'info', action, message, meta = {} }) {
    try {
      await Log.create({ level, action, message, meta });
    } catch (err) {
      // Never break main request flow if logging fails
      console.error('Failed to persist log:', err.message);
    }
  }

  async getLogs(query = {}) {
    const filter = {};
    if (query.level && ['info', 'warn', 'error'].includes(query.level)) {
      filter.level = query.level;
    }
    if (query.action && typeof query.action === 'string') {
      filter.action = { $regex: query.action.trim(), $options: 'i' };
    }

    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 50, 1), 100);
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      Log.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Log.countDocuments(filter),
    ]);

    return { logs, total, page, limit };
  }

  async clearLogs() {
    const result = await Log.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = new LogService();
