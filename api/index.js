const app = require('../app');
const { sequelize } = require('../models');
const { runSafeMigrations } = require('../utils/migrate');
const seedData = require('../seeders/seed');

let initPromise = null;

/**
 * Ensure database connection, safe migrations, and initial seed run once per cold start.
 */
async function ensureDatabaseReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await sequelize.authenticate();
      await runSafeMigrations();
      await seedData();
    })().catch((err) => {
      initPromise = null;
      console.error('[Vercel Init] Database initialization error:', err.message);
      throw err;
    });
  }
  return initPromise;
}

module.exports = async (req, res) => {
  try {
    await ensureDatabaseReady();
  } catch (err) {
    return res.status(500).json({
      message: 'Koneksi database gagal. Periksa DATABASE_URL / environment variables di Vercel.',
      error: process.env.NODE_ENV === 'production' ? undefined : err.message,
    });
  }
  return app(req, res);
};
