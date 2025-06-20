import dayjs from "dayjs";
import { access, constants } from "fs/promises";

import { CONFIG, DB_all, DB_run, DB_get } from "../config.mjs";
import { getGame } from "../models/game.mjs";

const CARD_CONFIG = { min_val: 1, max_val: 100, min_diff: 0.5 };
export const PHASES = { initial: 3, round: 1 };

export function Card(id, name, image = undefined, bad_luck_index = undefined) {
  this.id = id;
  this.name = name;
  this.image = image;
  this.bad_luck_index = bad_luck_index;
}

async function validateCard(card) {
  if (!card) throw new Error("Missing required parameter");

  const { name, image, bad_luck_index } = card;
  if (typeof name !== "string" || name.trim() === "") {
    throw new Error("Card name must be a non-empty string");
  }

  if (typeof image !== "string" || image.trim() === "") {
    throw new Error("Card image must be a non-empty string");
  }

  // Check if the file exists in the current directory.
  try {
    await access(`assets/${image}`, constants.F_OK);
  } catch {
    throw new Error("Card image must be a valid path/URL");
  }

  if (typeof bad_luck_index !== "number" || isNaN(bad_luck_index)) {
    throw new Error("Card bad_luck_index must be a valid number");
  }

  if (
    bad_luck_index < CARD_CONFIG.min_val ||
    bad_luck_index > CARD_CONFIG.max_val
  ) {
    throw new Error(
      `Card bad_luck_index must be between ${CARD_CONFIG.min_val} and ${CARD_CONFIG.max_val}`
    );
  }

  const rest_cards = await DB_all("SELECT bad_luck_index FROM cards");

  for (const rc of rest_cards) {
    // Check difference between every pair is > CARD_CONFIG.min_diff
    const diff = Math.abs(bad_luck_index - rc.bad_luck_index);
    if (diff < CARD_CONFIG.min_diff) {
      throw new Error(
        `bad_luck_index values ${bad_luck_index} and ${rc.bad_luck_index} differ by ${diff}, which is less than ${CARD_CONFIG.min_diff}.`
      );
    }
  }

  return true;
}

export async function createCard(card) {
  try {
    await validateCard(card);
    await DB_run(
      `INSERT INTO cards (name, image, bad_luck_index) VALUES (?, ?, ?)`,
      [card.name, card.image, card.bad_luck_index]
    );
    console.debug(
      `[createCard] Inserted card '${String(
        parseFloat(card.bad_luck_index.toFixed(2))
      ).padStart(5, " ")}'   '${card.name}'`
    );
  } catch (err) {
    // SQLite UNIQUE constraint error code is 'SQLITE_CONSTRAINT'
    if (err.code === "SQLITE_CONSTRAINT") {
      console.debug(
        `[createCard] Card with bad_luck_index ${card.bad_luck_index} already exists, skipping.`
      );
    } else {
      throw err; // rethrow unexpected errors
    }
  }
}

export async function getRoundCards(gameId, user) {
  if (!(gameId && user)) throw new Error("Missing required parameters");

  // Verify game belongs to user
  const game = await getGame(gameId, user);
  if (!game) throw new Error("Game not found or unauthorized");

  // Fetch cards played in rounds
  return await DB_all(
    `SELECT *
    FROM game_cards gc, cards c
    WHERE gc.cardId = c.cardId AND gc.gameId = ?
    ORDER BY c.bad_luck_index ASC`,
    gameId
  );
}

// Gets the player cards and the guess one
export async function getPlayerGuessCard(gameId, user) {
  if (!(gameId && user)) throw new Error("Missing required parameters");

  // Get all cards used in the game
  const allGameCards = await getRoundCards(gameId, user);

  // current player cards
  const playerCards = allGameCards
    .filter((r) => r.won || (r.round === null && r.won === null))
    .map((c) => new Card(c.cardId, c.name, c.image, c.bad_luck_index));

  // the cart to guess
  const guessCardData = allGameCards.find(
    (card) => card.won === null && card.round !== null
  );

  return {
    playerCards,
    guessCard:
      guessCardData &&
      new Card(
        guessCardData.cardId,
        guessCardData.name,
        guessCardData.image,
        guessCardData.bad_luck_index
      ),
    roundInfo: guessCardData && {
      roundNumber: guessCardData.round,
      startAt: guessCardData.round_start_at,
    },
  };
}

// Get all the round in a game
export async function getGameRounds(gameId, user) {
  if (!(gameId && user)) throw new Error("Missing required parameters");

  // Fetch cards played in rounds
  const rows = await getRoundCards(gameId, user);

  const roundsObj = {}; // Group cards by round
  for (const row of rows) {
    if (!roundsObj[row.round]) {
      roundsObj[row.round] = {
        round: row.round,
        won: row.won,
        cards: [],
      };
    }
    roundsObj[row.round].cards.push(new Card(row.cardId, row.name));
  }

  // Convert the object values to an array and sort by round
  return Object.values(roundsObj).sort((a, b) => a.round - b.round);
}

// Get all the card used in a game
async function getGameCards(gameId, user) {
  if (!(gameId && user)) throw new Error("Game ID and User must be defined");

  // Fetch cards played in rounds
  const playedCards = await getRoundCards(gameId, user);
  return playedCards.map((c) => new Card(c.cardId, c.name, c.image));
}

// Get all the unused cards for a game
async function getUnusedCards(gameId, user, count) {
  if (!(gameId && user && count))
    throw new Error("Missing required parameters");

  const usedCardIds = await getGameCards(gameId, user);
  let sql = "SELECT * FROM cards";
  let params = [];

  if (usedCardIds.length > 0) {
    const placeholders = usedCardIds.map(() => "?").join(",");
    params = usedCardIds.map((c) => c.id);
    sql += ` WHERE cardId NOT IN (${placeholders})`;
  }

  sql += ` ORDER BY RANDOM() LIMIT ?`;
  params.push(count);

  const unusedCards = await DB_all(sql, params);

  return unusedCards
    .sort((a, b) => a.bad_luck_index - b.bad_luck_index)
    .map((c) => new Card(c.cardId, c.name, c.image));
}

// Gets new random cards
export async function getCardsForPhase(gameId, user, count) {
  if (!(gameId && user && count))
    throw new Error("Missing required parameters");

  if (typeof count !== "number" || !Object.values(PHASES).includes(count)) {
    throw new Error(
      `status must be one of: ${Object.entries(PHASES)
        .map(([k, v]) => `${k} (${v})`)
        .join(", ")}`
    );
  }

  // Fetch unused cards for this game
  const cards = await getUnusedCards(gameId, user, count);
  if (cards.length < count) throw new Error("Missing required parameters");

  // Insert cards into game_cards table
  let roundNumber = null;
  switch (count) {
    case PHASES.initial: // round is NULL;
      roundNumber = null;
      break;
    case PHASES.round: // round number should be incremented
      {
        // Get current max round number for this game
        const maxRoundRow = await DB_get(
          "SELECT MAX(round) as maxRound FROM game_cards WHERE gameId = ?",
          gameId
        );
        roundNumber = (maxRoundRow?.maxRound ?? 0) + 1;
      }
      break;
    default:
      break;
  }

  const startRound = dayjs().toISOString();
  for (const card of cards) {
    await DB_run(
      "INSERT INTO game_cards (gameId, cardId, round, won, round_start_at) VALUES (?, ?, ?, ?, ?)",
      [gameId, card.id, roundNumber, null, startRound]
    );
  }

  return { cards, startRound, timer: CONFIG.ROUND_TIMER };
}

// Update the won status when round finish and check timer
export async function updateRoundCard(
  gameId,
  user,
  guessedPosition = undefined,
  endRoundStr = undefined
) {
  if (!(gameId && user)) throw new Error("Missing required parameters");

  // Gets the player cards and the guess one
  const { playerCards, guessCard, roundInfo } = await getPlayerGuessCard(
    gameId,
    user
  );

  if (!guessCard) {
    throw new Error("No card to guess in this round");
  }

  if (guessedPosition == null) {
    // Update the card and the game status
    await DB_run(
      `UPDATE game_cards SET won = ? WHERE gameId = ? AND cardId = ? AND round = ?`,
      [false, gameId, guessCard.id, roundInfo.roundNumber]
    );

    return { isCorrect: false, card: {} };
  }

  // Validate guessedPosition
  if (guessedPosition < 0 || guessedPosition > playerCards.length)
    throw new Error("Invalid guessed position");

  const startRound = dayjs(roundInfo.startAt);
  const endRound = dayjs(endRoundStr);
  // Validate Timestamps
  if (!(startRound.isValid() && endRound.isValid()))
    throw new Error("Invalid date formats");
  if (endRound.isBefore(startRound))
    throw new Error("endRound happen before the startRound");

  // Check the time delta
  const timeDeltaSeconds = endRound.diff(startRound, "second");
  if (timeDeltaSeconds > CONFIG.ROUND_TIMER) {
    // Update the card and the game status
    await DB_run(
      `UPDATE game_cards SET won = ? WHERE gameId = ? AND cardId = ? AND round = ?`,
      [false, gameId, guessCard.id, roundInfo.roundNumber]
    );

    return { isCorrect: false, card: {} };
  }

  const newOrder = [
    ...playerCards.slice(0, guessedPosition),
    guessCard,
    ...playerCards.slice(guessedPosition),
  ];

  // Check if bad_luck_index strictly ascending
  let isCorrect = true;
  for (let i = 1; i < newOrder.length; i++) {
    if (newOrder[i].bad_luck_index <= newOrder[i - 1].bad_luck_index) {
      isCorrect = false;
      break;
    }
  }

  // Update the card and the game status
  await DB_run(
    `UPDATE game_cards SET won = ? WHERE gameId = ? AND cardId = ? AND round = ?`,
    [isCorrect, gameId, guessCard.id, roundInfo.roundNumber]
  );

  return {
    isCorrect,
    card: isCorrect
      ? new Card(
          guessCard.id,
          guessCard.name,
          guessCard.image,
          guessCard.bad_luck_index
        )
      : {},
  };
}
