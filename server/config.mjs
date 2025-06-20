import sqlite from "sqlite3";
import "dotenv/config";

const BASE_API = "/api";
const URL_AUTH = "/auth";
const URL_GAME = "/games";

export const CONFIG = {
  DB_PATH: process.env.DB_PATH || "./stuff_happens.sqlite",

  API_URL: process.env.API_URL || "http://localhost",
  API_PORT: parseInt(process.env.API_PORT) || 3000,

  APP_URL: process.env.APP_URL || "http://localhost",
  APP_PORT: parseInt(process.env.APP_PORT) || 5173,

  KEY_LEN: parseInt(process.env.KEY_LEN) || 32,

  ROUTES: {
    API_AUTH: BASE_API + URL_AUTH,
    API_GAME: BASE_API + URL_GAME,
  },

  ROUND_TIMER: parseFloat(process.env.ROUND_TIMER) || 30,
};

// open the database
export const DB = new sqlite.Database(CONFIG.DB_PATH, (err) => {
  if (err) throw err;

  // Enable foreign key constraints for this connection
  DB.run("PRAGMA foreign_keys = ON;", (err) => {
    if (err) {
      console.error("Failed to enable foreign keys:", err.message);
    } else {
      console.log("Foreign key enforcement enabled.");
    }
  });
});

export function DB_run(sql, params = []) {
  return new Promise((resolve, reject) => {
    DB.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
}

export function DB_get(sql, params = []) {
  return new Promise((resolve, reject) => {
    DB.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function DB_all(sql, params = []) {
  return new Promise((resolve, reject) => {
    DB.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
