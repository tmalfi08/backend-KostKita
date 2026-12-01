const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;
const dialect = process.env.DB_DIALECT || 'sqlite';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'postgres';
const dbName = process.env.DB_NAME || 'kostkita';
const dbStorage = process.env.DB_STORAGE
  ? path.resolve(__dirname, '..', process.env.DB_STORAGE)
  : path.join(__dirname, '..', 'database.sqlite');

function buildSslOptions(isCloudDefault) {
  const sslEnabled = process.env.DB_SSL
    ? process.env.DB_SSL === 'true'
    : isCloudDefault;

  if (!sslEnabled) return {};
  return {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  };
}

let sequelize;

if (databaseUrl) {
  const pg = require('pg');
  const isLocalUrl = /localhost|127\.0\.0\.1/.test(databaseUrl);
  console.log('[Database] 🐘 Menggunakan PostgreSQL via DATABASE_URL');
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    dialectOptions: buildSslOptions(!isLocalUrl),
  });
} else if (dialect === 'postgres') {
  const pg = require('pg');
  const isLocalHost = dbHost === 'localhost' || dbHost === '127.0.0.1' || dbHost === 'postgres';
  console.log(`[Database] 🐘 Menggunakan PostgreSQL Database (${dbHost}:${dbPort}/${dbName})`);
  sequelize = new Sequelize(dbName, dbUser, dbPassword, {
    host: dbHost,
    port: dbPort,
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    dialectOptions: buildSslOptions(!isLocalHost),
  });
} else {
  console.log(`[Database] 💡 Menggunakan SQLite Database ('${path.basename(dbStorage)}')`);
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbStorage,
    logging: false,
  });
}

module.exports = { sequelize };
