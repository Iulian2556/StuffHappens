import { Card, Game, Round } from "../models/SHModels.mjs";

const API_URL = "http://localhost";
const API_PORT = 3001;
const SERVER_URL = `${API_URL}:${API_PORT}`;

export const GAME_STATUS = { in_progress: 0, won: 1, lost: 2, demo: 3 };

// --------------User--------------

const logIn = async (credentials) => {
  const response = await fetch(`${SERVER_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(credentials),
  });

  if (!response.ok) throw await response.text();

  const user = await response.json();
  return user;
};

const getUserInfo = async () => {
  const response = await fetch(`${SERVER_URL}/api/auth/user`, {
    method: "GET",
    credentials: "include",
  });
  const user = await response.json();

  if (!response.ok) throw user;
  return user;
};

const logOut = async () => {
  const response = await fetch(`${SERVER_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) throw await response.text();

  const res = await response.json();
  return res;
};

const signUp = async (credentials) => {
  const response = await fetch(`${SERVER_URL}/api/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(credentials),
  });
  const user = await response.json();

  if (!response.ok) throw user;
  return user;
};

// --------------Game--------------

const getGames = async () => {
  const response = await fetch(`${SERVER_URL}/api/games`, {
    method: "GET",
    credentials: "include",
  });
  const { games } = await response.json();

  if (!response.ok) throw games;
  return games.map(
    (g) => new Game(g.id, g.userId, g.guestId, g.status, g.startAt, g.cardWon)
  );
};

const createGame = async () => {
  const response = await fetch(`${SERVER_URL}/api/games`, {
    method: "POST",
    credentials: "include",
  });
  const game = await response.json();

  if (!response.ok) throw game;
  return {
    ...game,
    cards: game.cards.map((c) => new Card(c.id, c.name, c.image)),
  };
};

const deleteAllGames = async () => {
  const response = await fetch(`${SERVER_URL}/api/games`, {
    method: "DELETE",
    credentials: "include",
  });
  const res = await response.json();

  if (!response.ok) {
    throw res;
  }
  return res;
};

const checkGameId = (gameId) => {
  if (!(gameId && typeof gameId === "number" && gameId > 0))
    throw new Error("Invalid gameId. Must be a positive integer.");
};

const getGameData = async (gameId) => {
  checkGameId(gameId);
  const response = await fetch(`${SERVER_URL}/api/games/${gameId}`, {
    method: "GET",
    credentials: "include",
  });
  const { playerCards, guessCard } = await response.json();

  if (!response.ok) throw res;

  return {
    playerCards: playerCards.map(
      (c) => new Card(c.id, c.name, c.image, c.bad_luck_index)
    ),
    guessCard:
      guessCard &&
      new Card(
        guessCard.id,
        guessCard.name,
        guessCard.image,
        guessCard.bad_luck_index
      ),
  };
};

const deleteGame = async (gameId) => {
  checkGameId(gameId);
  const response = await fetch(`${SERVER_URL}/api/games/${gameId}`, {
    method: "DELETE",
    credentials: "include",
  });
  const res = await response.json();

  if (!response.ok) throw res;
  return res;
};

const getNewCard = async (gameId) => {
  checkGameId(gameId);
  const response = await fetch(`${SERVER_URL}/api/games/${gameId}/card`, {
    method: "GET",
    credentials: "include",
  });
  const res = await response.json();

  if (!response.ok) throw res;
  return {
    ...res,
    card: new Card(res.card.id, res.card.name, res.card.image),
  };
};

const sendGuess = async (gameId, data) => {
  checkGameId(gameId);
  const response = await fetch(`${SERVER_URL}/api/games/${gameId}/guess`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });
  const res = await response.json();

  if (!response.ok) throw res;
  return {
    ...res,
    card: new Card(
      res.card.id,
      res.card.name,
      res.card.image,
      res.card.bad_luck_index
    ),
  };
};

const getGameRounds = async (gameId) => {
  checkGameId(gameId);
  const response = await fetch(`${SERVER_URL}/api/games/${gameId}/rounds`, {
    method: "GET",
    credentials: "include",
  });
  const { rounds } = await response.json();

  if (!response.ok) throw rounds;
  return rounds.map((r) => new Round(r.round, r.won, r.cards));
};

// --------------Utils-------------

const getImage = async (img_name) => {
  // https://stackoverflow.com/questions/73678855/fetch-and-display-image-from-api-react
  const response = await fetch(`${SERVER_URL}/api/image/${img_name}`);
  if (!response.ok) throw new Error("Failed to fetch image");

  const imageBlob = await response.blob();
  const imageObjectURL = URL.createObjectURL(imageBlob);
  return imageObjectURL;
};

const API = {
  // User
  logIn,
  getUserInfo,
  logOut,
  signUp,
  // Game
  getGames,
  createGame,
  deleteAllGames,
  getGameData,
  deleteGame,
  getNewCard,
  sendGuess,
  getGameRounds,
  // Utils
  getImage,
};
export default API;
