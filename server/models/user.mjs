import crypto from "crypto";

import { CONFIG, DB_get, DB_run } from "../config.mjs";

export const USER_CONFIG = { min_username: 3, min_password: 5 };

export function User(id, email, username) {
  this.id = id;
  this.email = email;
  this.username = username;
}

export async function getUser(identifier, password) {
  if (!(identifier && password))
    throw new Error("An identifier and a password must be defined");

  const sql = `SELECT * FROM users WHERE username = ? OR email = ?`;
  const row = await DB_get(sql, [identifier, identifier]);

  if (!row) return false;

  const salt = Buffer.from(row.salt, "hex");
  const stored_pwd = Buffer.from(row.password, "hex");

  return await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, CONFIG.KEY_LEN, (err, derivedKey) => {
      if (err) reject(err);
      if (crypto.timingSafeEqual(stored_pwd, derivedKey))
        resolve(new User(row.userId, row.email, row.username));
      else resolve(false);
    });
  });
}

export const generateRandom = () => crypto.randomBytes(16);

export async function createUser(user) {
  if (!user) throw new Error("User must be defined");
  if (!user.username || user.username.length < USER_CONFIG.min_username)
    throw new Error("Username must be at least 3 characters long");
  if (!user.email)
    throw new Error("Email must be defined and in a valid format");
  if (!user.password || user.password.length < USER_CONFIG.min_password)
    throw new Error("Password must be at least 5 characters long");

  const salt = generateRandom();
  const derivedKey = await new Promise((resolve, reject) => {
    crypto.scrypt(user.password, salt, CONFIG.KEY_LEN, (err, derivedKey) => {
      if (err) reject(err);
      resolve(derivedKey);
    });
  });

  // Insert user
  const userId = await DB_run(
    `INSERT INTO users (email, username, password, salt) VALUES (?, ?, ?, ?)`,
    [
      user.email,
      user.username,
      derivedKey.toString("hex"),
      salt.toString("hex"),
    ]
  );
  return userId;
}
