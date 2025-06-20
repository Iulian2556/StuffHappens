import { DB, DB_run } from "./config.mjs";
import { createCard } from "./models/card.mjs";

const queries = {
  "Create users table": `CREATE TABLE IF NOT EXISTS users (
                          userId   INTEGER PRIMARY KEY AUTOINCREMENT,
                          email    TEXT UNIQUE NOT NULL,
                          username TEXT NOT NULL,
                          password TEXT NOT NULL,
                          salt     TEXT NOT NULL
                        )`,
  "Create cards table": `CREATE TABLE IF NOT EXISTS cards (
                          cardId         INTEGER PRIMARY KEY AUTOINCREMENT,
                          name           TEXT UNIQUE NOT NULL,
                          image          TEXT NOT NULL,
                          bad_luck_index REAL UNIQUE NOT NULL
                          )`,
  "Create games table": `CREATE TABLE IF NOT EXISTS games (
                          gameId     INTEGER PRIMARY KEY AUTOINCREMENT,
                          userId     INTEGER,
                          guestId    TEXT,
                          status     INTEGER NOT NULL,
                          start_at   TEXT NOT NULL,
                          
                          FOREIGN KEY(userId) REFERENCES users(userId)
                          )`,
  "Create game_cards table": `CREATE TABLE IF NOT EXISTS game_cards (
                                gcId           INTEGER PRIMARY KEY AUTOINCREMENT,
                                gameId         INTEGER NOT NULL,
                                cardId         INTEGER NOT NULL,
                                round          INTEGER,
                                won            BOOLEAN,
                                round_start_at TEXT NOT NULL,
                                
                                FOREIGN KEY(gameId) REFERENCES games(gameId) ON DELETE CASCADE, 
                                FOREIGN KEY(cardId) REFERENCES cards(cardId)
                              )`,
};

const cards = [
  {
    name: "Discover that the hike is too extreme for you",
    image: "image_01.png",
    bad_luck_index: 1.0,
  },
  {
    name: "They insult you in a language you don’t understand",
    image: "image_02.png",
    bad_luck_index: 2.0,
  },
  {
    name: "They yell at you for taking pictures where it is forbidden",
    image: "image_03.png",
    bad_luck_index: 3.0,
  },
  {
    name: "An animal blocks you on the road for hours",
    image: "image_04.png",
    bad_luck_index: 5.0,
  },
  {
    name: "Find out that the beach of dreams is closed for work",
    image: "image_05.png",
    bad_luck_index: 7.0,
  },
  {
    name: "They pass you off as a scam as a cultural experience",
    image: "image_06.png",
    bad_luck_index: 9.0,
  },
  {
    name: "Get a ticket for crossing the red",
    image: "image_07.png",
    bad_luck_index: 14.0,
  },
  {
    name: "You have food poisoning from street food",
    image: "image_08.png",
    bad_luck_index: 15.0,
  },
  {
    name: "Your travel companion snores very loudly",
    image: "image_09.png",
    bad_luck_index: 16.5,
  },
  {
    name: "You are attacked by a stranger",
    image: "image_10.png",
    bad_luck_index: 22.0,
  },
  {
    name: "Get burned touching a motorbike parked in the sun",
    image: "image_11.png",
    bad_luck_index: 23.0,
  },
  {
    name: "Injure yourself slipping in an ancient temple",
    image: "image_12.png",
    bad_luck_index: 28.0,
  },
  {
    name: "Slip in a muddy area and lose a shoe",
    image: "image_13.png",
    bad_luck_index: 29.0,
  },
  {
    name: "Drop your phone in the sea",
    image: "image_14.png",
    bad_luck_index: 31.0,
  },
  {
    name: "Miss the train by a few seconds",
    image: "image_15.png",
    bad_luck_index: 33.0,
  },
  {
    name: "Have an argument with your travel companion",
    image: "image_16.png",
    bad_luck_index: 34.5,
  },
  {
    name: "The taxi takes you to the wrong place and leaves",
    image: "image_17.png",
    bad_luck_index: 36.0,
  },
  {
    name: "Find yourself in the middle of a violent demonstration",
    image: "image_18.png",
    bad_luck_index: 37.0,
  },
  {
    name: "Get scammed by exchanging money on the street",
    image: "image_19.png",
    bad_luck_index: 38.0,
  },
  {
    name: "A mouse gets into your backpack",
    image: "image_20.png",
    bad_luck_index: 39.5,
  },
  {
    name: "Wake up too late and miss the excursion",
    image: "image_21.png",
    bad_luck_index: 40.5,
  },
  {
    name: "Find yourself in a horrible and dirty hostel",
    image: "image_22.png",
    bad_luck_index: 41.0,
  },
  {
    name: "Have an allergic reaction to a local dish",
    image: "image_23.png",
    bad_luck_index: 43.0,
  },
  {
    name: "Get bitten by hundreds of mosquitoes in one night",
    image: "image_24.png",
    bad_luck_index: 43.5,
  },
  {
    name: "Get lost in a foreign city with no internet",
    image: "image_25.png",
    bad_luck_index: 45.0,
  },
  {
    name: "Get stung by a jellyfish while swimming",
    image: "image_26.png",
    bad_luck_index: 45.5,
  },
  {
    name: "Discover that your hotel room is infested with bugs",
    image: "image_27.png",
    bad_luck_index: 46.0,
  },
  {
    name: "You end up in a local hospital for an illness",
    image: "image_28.png",
    bad_luck_index: 47.5,
  },
  {
    name: "They lock you out of your lodging",
    image: "image_29.png",
    bad_luck_index: 48.5,
  },
  {
    name: "You fall off a rental scooter",
    image: "image_30.png",
    bad_luck_index: 50.0,
  },
  {
    name: "It rains the entire trip",
    image: "image_31.png",
    bad_luck_index: 51.5,
  },
  {
    name: "They steal your wallet on the subway",
    image: "image_32.png",
    bad_luck_index: 53.0,
  },
  {
    name: "Book a non-existing hotel",
    image: "image_33.png",
    bad_luck_index: 58.5,
  },
  {
    name: "You get diarrhea during a guided tour",
    image: "image_34.png",
    bad_luck_index: 60.0,
  },
  {
    name: "Drink tap water and get sick",
    image: "image_35.png",
    bad_luck_index: 61.0,
  },
  {
    name: "You get a serious sunburn on your first day",
    image: "image_36.png",
    bad_luck_index: 64.0,
  },
  {
    name: "Your baggage is lost at the airport",
    image: "image_37.png",
    bad_luck_index: 67.0,
  },
  {
    name: "A stray dog bites you",
    image: "image_38.png",
    bad_luck_index: 68.0,
  },
  {
    name: "Your tour guide is a scammer",
    image: "image_39.png",
    bad_luck_index: 70.0,
  },
  {
    name: "Burst a tire in the middle of nowhere",
    image: "image_40.png",
    bad_luck_index: 71.5,
  },
  {
    name: "Lose your passport during travel",
    image: "image_41.png",
    bad_luck_index: 77.5,
  },
  {
    name: "You are denied boarding for an expired document",
    image: "image_42.png",
    bad_luck_index: 79.0,
  },
  {
    name: "Get robbed while sleeping on the train",
    image: "image_43.png",
    bad_luck_index: 82.0,
  },
  {
    name: "Realize that you booked the wrong flight for the wrong day",
    image: "image_44.png",
    bad_luck_index: 82.5,
  },
  {
    name: "You are in a remote location with no signal",
    image: "image_45.png",
    bad_luck_index: 84.0,
  },
  {
    name: "You are kidnapped by an armed group",
    image: "image_46.png",
    bad_luck_index: 86.0,
  },
  {
    name: "Your flight is cancelled and you are blocked for one night",
    image: "image_47.png",
    bad_luck_index: 89.0,
  },
  {
    name: "You are arrested by mistake",
    image: "image_48.png",
    bad_luck_index: 90.0,
  },
  {
    name: "You get lost in the jungle during a hike",
    image: "image_49.png",
    bad_luck_index: 92.0,
  },
  {
    name: "A volcanic eruption blocks your flight",
    image: "image_50.png",
    bad_luck_index: 96.0,
  },
  {
    name: "Get lost in the desert without water",
    image: "image_51.png",
    bad_luck_index: 98.0,
  },
  {
    name: "They mistake you for a local criminal",
    image: "image_52.png",
    bad_luck_index: 100.0,
  },
];

async function insertCards(cards) {
  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("Cards array is empty or invalid");
  }

  try {
    await DB_run("BEGIN TRANSACTION");

    for (const card of cards) {
      await createCard(card);
    }

    await DB_run("COMMIT");
  } catch (err) {
    await DB_run("ROLLBACK");
    throw err;
  }
}

async function setupDatabase() {
  try {
    // Create tables
    for (const [key, sql] of Object.entries(queries)) {
      await DB_run(sql);
      console.debug(`[setupDatabase] ${key} - Done!`);
    }

    await insertCards(cards);

    console.debug("[setupDatabase] Database setup complete.");
  } catch (err) {
    console.error("[setupDatabase] Error during setup:", err);
  } finally {
    DB.close((err) => {
      if (err) console.error("[setupDatabase] Error closing DB:", err);
      else console.debug("[setupDatabase] Database connection closed.");
    });
  }
}

setupDatabase();
