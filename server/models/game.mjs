import dayjs from "dayjs";

import { DB_all, DB_get, DB_run } from "../config.mjs";
import { getRoundCards } from "./card.mjs";

export const GAME_STATUS = { in_progress: 0, won: 1, lost: 2, demo: 3 };
export const GAME_CONDITIONS = { win: 6, lose: 3 };

export function Game(
  id,
  userId = null,
  guestId = null,
  status,
  startAt = undefined,
  cardWon = undefined
) {
  this.id = id;
  this.userId = userId;
  this.guestId = guestId;
  this.status = status;
  this.startAt = dayjs(startAt ?? undefined);
  this.cardWon = cardWon;
}

export async function getAllGames(user) {
  if (!user) throw new Error("User must be defined");

  const rows = await DB_all(
    `SELECT g.*,
            COUNT(CASE
              WHEN gc.won = 1 OR gc.round IS NULL
                THEN 1
                ELSE NULL
              END
            ) AS cardCount
    FROM games g, game_cards gc
    WHERE g.gameId = gc.gameId AND g.userId = ?
    GROUP BY g.gameId, g.userId, g.guestId, g.status, g.start_at`,
    user
  );
  if (!rows) return undefined;

  return rows.map(
    (row) =>
      new Game(
        row.gameId,
        row.userId,
        row.guestId,
        row.status,
        row.start_at,
        row.cardCount
      )
  );
}

export async function createGame(game) {
  if (!game) throw new Error("game must be defined");

  const { userId, guestId, status } = game;

  // Validate userId: must be positive integer or not present for guest
  if (userId && (!Number.isInteger(userId) || userId <= 0))
    throw new Error("userId must be a positive integer or null/undefined");

  // Validate guestId: must be a non-empty string or not present for registered user
  if (guestId && (typeof guestId !== "string" || guestId.trim() === ""))
    throw new Error("guestId must be a non-empty string or null/undefined");

  // Exactly one of userId or guestId must be provided
  if ((!userId && !guestId) || (userId && guestId))
    throw new Error("Either userId or guestId must be provided, but not both");

  // Validate status: must be a number and one of the GAME_STATUS values
  if (
    typeof status !== "number" ||
    !Object.values(GAME_STATUS).includes(status)
  ) {
    throw new Error(
      `status must be one of: ${Object.entries(GAME_STATUS)
        .map(([k, v]) => `${k} (${v})`)
        .join(", ")}`
    );
  }
  const startAt = dayjs().toISOString();
  const gameId = await DB_run(
    "INSERT INTO games (userId, guestId, status, start_at) VALUES (?, ?, ?, ?)",
    [userId, guestId, status, startAt]
  );

  return gameId;
}

export async function getGame(gameId, user) {
  if (!(gameId && user)) throw new Error("Game ID and User must be defined");

  const row = await DB_get(
    "SELECT * FROM games WHERE gameId = ? AND (userId = ? OR guestId = ?)",
    [gameId, user, user]
  );
  if (!row) return undefined;

  return new Game(
    row.gameId,
    row.userId,
    row.guestId,
    row.status,
    row.start_at
  );
}

async function checkGameStatus(gameId, user) {
  const game = await getGame(gameId, user);
  if (!game) throw new Error("Game not found or unauthorized");

  if (game.status === GAME_STATUS.demo) return GAME_STATUS.demo;

  // Fetch all cards played in the game for the user
  const cards = await getRoundCards(gameId, user);

  // Count how many cards the player has guess correctly
  if (
    cards.filter((card) => card.won == true || card.won === null).length >=
    GAME_CONDITIONS.win
  )
    return GAME_STATUS.won; // Player collected 6 cards => won

  // Count how many cards the player failed to guess
  if (
    cards.filter((card) => card.won == false).length >= GAME_CONDITIONS.lose
  ) {
    return GAME_STATUS.lost; // Player failed 3 rounds => lost
  }

  // Otherwise, the game is still in progress
  return GAME_STATUS.in_progress;
}

// Update the status when game finish
export async function updateGameStatus(gameId, user) {
  if (!(gameId && user)) throw new Error("Game ID, User must be defined");

  const status = await checkGameStatus(gameId, user);
  if (status !== GAME_STATUS.in_progress) {
    // Update the status
    await DB_run("UPDATE games SET status = ? WHERE gameId = ? ", [
      status,
      gameId,
    ]);
  }
  return status;
}

export async function deleteGame(game) {
  if (!game) throw new Error("game must be defined");

  const { id, userId, guestId } = game;

  // Validate userId: must be positive integer or not present for guest
  if (userId && (!Number.isInteger(userId) || userId <= 0))
    throw new Error("userId must be a positive integer or null/undefined");

  // Validate guestId: must be a non-empty string or not present for registered user
  if (guestId && (typeof guestId !== "string" || guestId.trim() === ""))
    throw new Error("guestId must be a non-empty string or null/undefined");

  // Exactly one of userId or guestId must be provided
  if ((!userId && !guestId) || (userId && guestId))
    throw new Error("Either userId or guestId must be provided, but not both");

  // Delete specific game by gameId and user/guest id
  if (id) {
    const sql = userId
      ? "DELETE FROM games WHERE gameId = ? AND userId = ?"
      : "DELETE FROM games WHERE gameId = ? AND guestId = ?";
    const params = [id, userId || guestId];
    return await DB_run(sql, params);
  }

  // Delete all users games with GAME_STATUS.in_progress
  if (userId) {
    const sql = `DELETE FROM games WHERE userId = ? AND status = ${GAME_STATUS.in_progress}`;
    return await DB_run(sql, userId);
  }

  // Delete all guest games
  if (guestId) {
    return await DB_run("DELETE FROM games WHERE guestId = ?", guestId);
  }
}
