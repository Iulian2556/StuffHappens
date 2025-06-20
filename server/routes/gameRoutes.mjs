import { Router } from "express";
import { check, validationResult } from "express-validator";

import { isLoggedIn, isLoggedInOrDemo } from "./userRoutes.mjs";
import {
  GAME_STATUS,
  getAllGames,
  createGame,
  deleteGame,
  updateGameStatus,
} from "../models/game.mjs";
import {
  PHASES,
  getGameRounds,
  getCardsForPhase,
  getPlayerGuessCard,
  updateRoundCard,
} from "../models/card.mjs";

// Auth Routes
const router = Router();

// GET /api/games -> Get all games played for registered users
router.get("", isLoggedIn, async (req, res) => {
  try {
    // Verify game belongs to user
    const games = await getAllGames(req.user.id);
    res.json({ games });
  } catch (err) {
    console.debug("Error getting the games", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/games -> Start a new game for a users
router.post("", isLoggedInOrDemo, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const userId = req.user.id;
  // Determine if userId is demo or registered (demoUserId is a hex string, userId is a number)
  const isGuest = typeof userId === "string";

  const User = isGuest ? { guestId: userId } : { userId };

  try {
    // Create a new game with status 'in_progress'
    const gameId = await createGame({
      ...User,
      status: isGuest ? GAME_STATUS.demo : GAME_STATUS.in_progress,
    });

    // Generate initial 3 cards
    const { cards, startRound } = await getCardsForPhase(
      gameId,
      userId,
      PHASES.initial
    );

    res.status(201).json({ gameId, cards, startGame: startRound });
  } catch (err) {
    console.debug("Error creating game", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/games -> Deletes the all games
router.delete("", isLoggedInOrDemo, async (req, res) => {
  const userId = req.user.id;
  // Determine if userId is demo or registered (demoUserId is a hex string, userId is a number)
  const User = typeof userId === "string" ? { guestId: userId } : { userId };

  try {
    // Delete games (cascading deletes will clean related data)
    await deleteGame(User);
    res.status(201).json({ message: "Pending games deleted successfully" });
  } catch (err) {
    console.debug("Error ending pending games:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/games/<gameId> -> Obtain the player cards and the one to guess
router.get(
  "/:gameId",
  isLoggedInOrDemo,
  [
    check("gameId")
      .exists()
      .withMessage("Game ID is required")
      .isInt({ gt: 0 })
      .withMessage("Game ID must be a positive integer"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      // Gets the player cards and the guess one
      const { playerCards, guessCard } = await getPlayerGuessCard(
        req.params.gameId,
        req.user.id
      );
      res.json({ playerCards, guessCard });
    } catch (err) {
      console.debug("Error getting the cards:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// DELETE /api/games/<gameId> -> End the game for a users
router.delete("/:gameId", isLoggedIn, async (req, res) => {
  const userId = req.user.id;
  // Determine if userId is demo or registered (demoUserId is a hex string, userId is a number)
  const User = typeof userId === "string" ? { guestId: userId } : { userId };

  try {
    // Delete a game (cascading deletes will clean related data)
    await deleteGame({ gameId: req.params.gameId, ...User });
    res.status(201).json({ message: "Game deleted successfully" });
  } catch (err) {
    console.debug("Error ending demo session:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/games/<gameId>/card -> Obtain the now board card
router.get(
  "/:gameId/card",
  isLoggedInOrDemo,
  [
    check("gameId")
      .exists()
      .withMessage("Game ID is required")
      .isInt({ gt: 0 })
      .withMessage("Game ID must be a positive integer"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      // Generate the new card for the round
      const { cards, startRound } = await getCardsForPhase(
        req.params.gameId,
        req.user.id,
        PHASES.round
      );

      res.json({ card: cards[0], startRound });
    } catch (err) {
      console.debug("Error getting a new card:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// POST /api/games/<gameId>/guess -> Submit player's guess for a round
router.post(
  "/:gameId/guess",
  isLoggedInOrDemo,
  [
    check("gameId")
      .exists()
      .withMessage("Game ID is required")
      .isInt({ gt: 0 })
      .withMessage("Game ID must be a positive integer"),
    check("guessedPosition")
      .optional()
      .isInt()
      .withMessage("guessedPosition must be an integer"),
    check("endRound")
      .optional()
      .isISO8601()
      .withMessage("endRound must be a valid ISO8601 date string"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const { isCorrect, card } = await updateRoundCard(
        req.params.gameId,
        req.user.id,
        req.body.guessedPosition,
        req.body.endRound
      );
      const gameStatus = await updateGameStatus(req.params.gameId, req.user.id);

      res.json({
        isCorrect,
        gameStatus,
        card,
      });
    } catch (err) {
      console.debug("Error during the card guess process:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// GET /api/games/<gameId>/rounds -> Get current game rounds
router.get(
  "/:gameId/rounds",
  isLoggedInOrDemo,
  [
    check("gameId")
      .exists()
      .withMessage("Game ID is required")
      .isInt({ gt: 0 })
      .withMessage("Game ID must be a positive integer"),
  ],
  async (req, res) => {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      // Fetch game cards and status
      const rounds = await getGameRounds(req.params.gameId, req.user.id);
      res.json({ rounds });
    } catch (err) {
      console.debug("Error getting game rounds:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
