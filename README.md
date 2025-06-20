# Stuff Happens

Stuff Happens is a full-stack, responsive web application and server-authoritative card game engine adapted from the popular board game *Stuff Happens*. The game challenges players to evaluate and rank unfortunate life events based on an objective "Bad Luck Index" (ranging from 1.0 to 100.0).

Engineered with React 19 and Node.js/Express, the platform features a strict server-authoritative state engine that prevents client-side inspection of card values, validates strict monotonic ordering upon placement, enforces sub-second round countdown deadlines, and tracks player progression through a normalized SQLite relational schema.

---

## Architecture

The system implements a decoupled client-server architecture with stateful cookie-based session management, CORS credential transmission, and a clear separation between presentation, middleware security, domain logic, and persistence.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="img/architecture.dark.png">
    <img src="img/architecture.png" alt="Stuff Happens System Architecture" width="100%">
  </picture>
</p>

### Relational Persistence Model

The SQLite schema enforces foreign-key integrity (`PRAGMA foreign_keys = ON;`) across four normalized entities:

- **`users`**: Registered player credentials secured via 64-byte `crypto.scrypt` hashes and 16-byte random salts.
- **`cards`**: Catalog of 52 situation cards, each keyed by a unique severity rating (`bad_luck_index` from `1.0` to `100.0`, minimum delta `0.5`).
- **`games`**: Match sessions linked either `1:N` to an authenticated `userId` or to an ephemeral `guestId` for Demo Mode (`in_progress`, `won`, `lost`, `demo`).
- **`game_cards`**: Associative join table tracking each card dealt per round, guess outcome (`won`), and server-side `round_start_at` deadline (`ON DELETE CASCADE` on match cleanup).

---

## Features & Gameplay Mechanics

### 1. Core Game Rules

- **Initial Hand**: Each game begins with the player receiving 3 random situation cards from the deck. These initial cards are sorted in ascending order of their Bad Luck Index, and their index scores are fully revealed.
- **Round Mechanics**: In each active round, a random card is drawn from the unplayed deck pool. The card's title and illustration are presented to the player, while its Bad Luck Index is concealed.
- **Card Placement**: The player must select an insertion slot among their existing cards to position the new card correctly according to its estimated severity.
- **Win & Loss Conditions**:
  - **Victory**: Accumulate 6 cards in total on the player's board.
  - **Defeat**: Accumulate 3 incorrect guesses or timeouts.
- **Dual Play Modes**:
  - **Registered Mode**: Complete match history, win/loss records, and historical round details persisted to the user account.
  - **Demo / Guest Mode**: Instant gameplay without account creation, utilizing ephemeral session identifiers.

### 2. Server-Authoritative Anti-Cheat & Ordering Engine

To eliminate client-side cheating and inspection via browser developer tools:

- **Index Concealment**: Active round cards sent to the client omit the `bad_luck_index` property.
- **Monotonic Order Verification**: When a player submits a slot position $k \in [0, M]$, the server reconstructs the proposed sequence:
  $$S = [c_0, c_1, \dots, c_{k-1}, c_{\text{guess}}, c_k, \dots, c_{M-1}]$$

  The move is evaluated as valid if and only if the Bad Luck Indices remain strictly monotonically increasing:
  $$\forall i \in [1, |S|-1], \quad S[i].\mathit{bad\\_luck\\_index} > S[i-1].\mathit{bad\\_luck\\_index}$$

- **Server-Side Round Timer Enforcement**: A 30-second round timer (`CONFIG.ROUND_TIMER = 30`) is initiated upon card retrieval (`round_start_at`). Upon guess submission, the server computes $\Delta t = t_{\text{end}} - t_{\text{start}}$. If $\Delta t > 30\text{s}$, the move is automatically scored as a failed round regardless of placement.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="img/round-lifecycle.dark.png">
    <img src="img/round-lifecycle.png" alt="Stuff Happens Round Lifecycle & Anti-Cheat Validation Sequence" width="100%">
  </picture>
</p>

---

## Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | 19.1.0 | Component-driven UI and virtual DOM rendering |
| **Routing** | React Router | 7.6.2 | Declarative client-side routing and view transitions |
| **Bundler & Build Tool** | Vite | 6.3.5 | Fast ESM development server and production bundler |
| **UI Components & Styling** | React-Bootstrap / Bootstrap | 2.10.10 / 5.3.6 | Grid layout, responsive navigation, cards, and modal dialogs |
| **Iconography** | Bootstrap Icons | 1.13.1 | Visual icons for timer, status badges, and action buttons |
| **Client-Side State** | React Context API | Native | Centralized user authentication state and session lifecycle |
| **Date & Time Utilities** | Day.js | 1.11.13 | Parsing, formatting, and time calculations across client and server |
| **Backend Runtime** | Node.js | v20+ LTS | Asynchronous event-driven runtime using ES Modules (`.mjs`) |
| **Web Server Framework** | Express | 4.21.2 | RESTful routing, middleware composition, and static file serving |
| **Database & Driver** | SQLite 3 (`sqlite3`) | 5.1.7 | ACID-compliant embedded relational database with foreign keys |
| **Session Management** | `express-session` | 1.18.1 | Stateful cookie session management for users and demo sessions |
| **Authentication Strategy** | Passport.js (`passport-local`) | 0.7.0 / 1.0.0 | Local credential authentication strategy |
| **Cryptography** | Node.js `crypto` | Native | Password hashing with `scrypt`, 16-byte random salts, and `timingSafeEqual` |
| **Input Validation** | `express-validator` | 7.2.1 | Declarative schema validation and request sanitization |
| **HTTP Logging** | Morgan | 1.10.0 | Development HTTP request logging |
| **CORS Handling** | CORS | 2.8.5 | Cross-Origin Resource Sharing with credential support |
| **Environment Configuration** | Dotenv | 16.5.0 | Secure loading of environment variables (`.env`) |

---

## Setup & Installation

### Prerequisites

- **Node.js** (v20+ LTS recommended)
- **npm** (v10+)

### 1. Clone the Repository

```bash
git clone https://github.com/Iulian2556/StuffHappens.git
cd StuffHappens
```

### 2. Server Configuration & Execution

```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Initialize database schema and card catalog (if starting fresh)
node db_init.mjs

# Start backend server in development mode (runs on port 3001)
npm run server
```

The server listens on `http://localhost:3001`. Configuration options (database path, ports, round timer length) can be customized in `server/.env`.

### 3. Client Setup & Execution

```bash
# Navigate to the client folder (in a separate terminal)
cd client

# Install dependencies
npm install

# Start Vite development server (runs on port 5173)
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

### 4. Test Accounts

The seeded database includes preconfigured user accounts for testing:

| Username | Password | Purpose |
| :--- | :--- | :--- |
| `Test` | `test123` | Account pre-populated with match history and round recaps |
| `Player` | `player123` | Clean account with zero historical games |
| *Guest Mode* | *None* | Unauthenticated instant gameplay accessible directly from the landing page |

---

## REST API Specification

All API endpoints are mounted under `/api` and exchange data via `application/json`. Session state is maintained through `connect.sid` HTTP-only cookies.

### 1. Authentication Routes (`/api/auth`)

| Method | Endpoint | Middleware Guard | Request Payload | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `POST` | `/login` | Passport `LocalStrategy` | `{ "username": "string", "password": "string" }` | `201` | `401` | Authenticates user via email/username; serializes session |
| `GET` | `/user` | Session check | None | `200` | `401` | Retrieves session profile for authenticated user |
| `POST` | `/logout` | Session check | None | `200` | - | Destroys active session and clears authentication cookie |
| `POST` | `/signup` | `express-validator` | `{ "username": "...", "email": "...", "password": "..." }` | `201` | `400`, `409`, `500` | Validates credentials, salts/hashes password, registers user |

### 2. Game & Round Lifecycle Routes (`/api/games`)

| Method | Endpoint | Middleware Guard | Request Parameters / Body | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/` | `isLoggedIn` | None | `200` | `401`, `500` | Retrieves match history and card count for logged-in user |
| `POST` | `/` | `isLoggedInOrDemo` | None | `201` | `400`, `500` | Creates new game session; deals 3 sorted initial cards |
| `DELETE` | `/` | `isLoggedInOrDemo` | None | `201` | `500` | Deletes all pending matches for current user or guest |
| `GET` | `/:gameId` | `isLoggedInOrDemo` | Path: `gameId` (positive integer) | `200` | `400`, `500` | Retrieves player board cards and active round card |
| `DELETE` | `/:gameId` | `isLoggedIn` | Path: `gameId` (positive integer) | `201` | `401`, `500` | Permanently deletes a specific game session |
| `GET` | `/:gameId/card` | `isLoggedInOrDemo` | Path: `gameId` (positive integer) | `200` | `400`, `500` | Draws unplayed card for new round, sets 30s timer stamp |
| `POST` | `/:gameId/guess` | `isLoggedInOrDemo` | Path: `gameId`<br>Body: `{ "guessedPosition": int, "endRound": "ISO8601" }` | `200` | `400`, `500` | Evaluates monotonic placement & 30s timer; updates state |
| `GET` | `/:gameId/rounds` | `isLoggedInOrDemo` | Path: `gameId` (positive integer) | `200` | `400`, `500` | Retrieves round history with card details for game recap |

### 3. Static Media Route (`/api/image`)

| Method | Endpoint | Middleware Guard | Parameters | Success | Errors | Description |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/:imageName` | None (Public) | Path: `imageName` (e.g. `image_01.png`) | `200` | `404` | Serves PNG situation artwork from `server/assets/` |

---

## Frontend Architecture

The user interface is built as a single-page application with modular, reusable components and centralized state management:

```
client/src/
├── context/
│   └── AuthContext.jsx          # Session state, user lifecycle, and login/logout handlers
├── services/
│   └── API.mjs                  # Centralized HTTP client wrapping fetch with credentials
├── models/
│   └── SHModels.mjs             # Client-side domain entity definitions (Card, Game, Round)
├── components/
│   ├── GameBoard.jsx            # Dynamic game container managing rounds and cards
│   ├── CardList.jsx             # Horizontal card shelf with interactive insertion slot buttons
│   ├── CustomCard.jsx           # Card presentation with artwork, description, and score badge
│   ├── Timer.jsx                # Circular / progress countdown timer with animated color shifts
│   ├── NavHeader.jsx            # Responsive navigation header with auth triggers
│   ├── LoginForm.jsx            # Form validation and login state management
│   ├── SignupForm.jsx           # Registration form with live credential validation
│   ├── GameHistoryList.jsx      # Historical game matches table with status badges
│   └── RoundRecap.jsx           # Modal dialog illustrating round-by-round card decisions
└── pages/
    ├── LandingPage.jsx          # Welcome portal with game rules overview and demo play
    ├── GamePage.jsx             # Active game engine coordinator and state transitions
    ├── ProfilePage.jsx          # User statistics dashboard and historical recap viewer
    └── LoginPage.jsx            # Tabbed authentication container (Login / Register)
```
