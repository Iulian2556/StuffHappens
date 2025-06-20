# Stuff Happens

## React Client Application Routes

- Route `/`: Home page with welcome message and navigation links.
- Route `/login`: Login page for user authentication and registration.
- Route `/game`: Main game interface where players place cards and play rounds.
- Route `/profile`: User profile page showing game history and statistics, only for .

## API Server

- **POST** `/api/auth/login`
  - **Description:**
    Authenticates a user using username (or email) and password via Passport local strategy. On success, starts a session and returns user info.
  - **Request Parameters:**
    None (all data in request body).
  - **Request Body:**

    ```json
    {
      "username": "string",
      "password": "string"
    }
    ```

  - **Request Headers:**
    - `Content-Type: application/json`
  - **Response:** `201` Created

    ```json
    {
      "message": "Logged in successfully",
      "user": {
        "id": 1,
        "email": "test@example.com",
        "username": "Test"
      }
    }
    ```

  - **Error Responses:**
    - `401` Unauthorized  

- **GET** `/api/auth/user`
  - **Description:**
    Returns authenticated user information if logged in.
  - **Request Parameters:**
    None.
  - **Request Body:**
    None.
  - **Request Headers:**
    None
  - **Response:** `200` OK

    ```json
    {
      "message": "User is authenticated",
      "user": {
        "id": 1,
        "email": "test@example.com",
        "username": "Test"
      }
    }
    ```

  - **Error Responses:**
    - `401` Unauthorized

- **POST** `/api/auth/logout`
  - **Description:**
    Logs out the current user and destroys the session.
  - **Request Parameters:**
    None.
  - **Request Body:**
    None.
  - **Request Headers:**
    None.
  - **Response:** `200` OK
  
    ```json
    {
      "message": "Logged out successfully"
    }
    ```

  - **Error Responses:**
    None (will return 200 even if not logged in).

- **POST** `/api/auth/signup`
  - **Description:**
    Registers a new user with username, email, and password. Performs validation and checks for uniqueness.
  - **Request Parameters:**
    None.
  - **Request Body:**
  
    ```json
    {
      "username": "string",
      "email": "string",
      "password": "string"
    }
    ```

  - **Request Headers:**  
    - `Content-Type: application/json`
  - **Response:** `201` Created

    ```json
    {
      "message": "User registered successfully",
      "user": {
        "id": 1,
        "email": "test@example.com",
        "username": "Test"
      }
    }
    ```

  - **Error Responses:**
    - `400` Bad Request
      - Body (validation errors)
    - `409` Conflict (if email already exists)
      - Body:

        ```json
        {
          "error": "Conflict Error"
        }
        ```

    - `500` Internal Server Error
      - Body:  

        ```json
        {
          "error": "Internal server error"
        }
        ```

- **GET** `/api/games`
  - **Description:**
    Retrieve all games played by the authenticated user.
  - **Request Parameters:**
    None.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Must be authenticated (session cookie).
  - **Response:** `200` OK
  
    ```json
    {
      "games": [
        {
          "id": 1,
          "userId": 1,
          "guestId": null,
          "status": 0,
          "startAt": "2025-06-10T10:00:00.000Z",
          "cardWon": 3
        },
        ...
      ]
    }
    ```

  - **Error Responses:**
    - `401` Unauthorized

      ```json
      {
        "error": "Not authorized"
      }
      ```

    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **POST** `/api/games`
  - **Description:**
    Start a new game for an authenticated or demo user.
  - **Request Parameters:**
    None.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `201` Created

    ```json
    {
      "gameId": 1,
      "cards": [
        {
          "id": 16,
          "name": "Have an argument with your travel companion",
          "image": "image_16.png"
        },
        {
          "id": 25,
          "name": "Get lost in a foreign city with no internet",
          "image": "image_25.png"
        },
        {
          "id": 36,
          "name": "Get a serious sunburn on your first day",
          "image": "image_36.png"
        }
      ],
      "startGame": "2025-06-10T10:00:00.000Z"
    }
    ```

  - **Error Responses:**
    - `400` Bad Request
      - Body (validation errors)

    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **DELETE** `/api/games`
  - **Description:**
    Deletes all pending games for the authenticated or demo user.
  - **Request Parameters:**
    None.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `201` Created

    ```json
    {
      "message": "Pending games deleted successfully"
    }
    ```

  - **Error Responses:**
    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **GET** `/api/games/:gameId`
  - **Description:**
    Obtain the player’s current cards and the card to guess for the specified game.
  - **Request Parameters:**
    - `gameId` (path parameter): Positive integer representing the game ID.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `200` OK

      ```json
      {
        "playerCards": [
          {
            "id": 16,
            "name": "Have an argument with your travel companion",
            "image": "image_16.png",
            "bad_luck_index": 34.5
          },
          {
            "id": 25,
            "name": "Get lost in a foreign city with no internet",
            "image": "image_25.png",
            "bad_luck_index": 45
          },
          {
            "id": 36,
            "name": "Get a serious sunburn on your first day",
            "image": "image_36.png",
            "bad_luck_index": 64
          }
        ],
        "guessCard": {
          "id": 20,
          "name": "A mouse gets into your backpack",
          "image": "image_20.png",
          "bad_luck_index": 39.5
        }
      }
      ```

  - **Error Responses:**
    - `400` Bad Request**
      - Body (validation errors)
    - `500` Internal Server Error**

      ```json
      {
        "error": "Internal Server Error"
      }
      ```

- **DELETE** `/api/games/:gameId`
  - **Description:**
    Ends and deletes a specific game for an authenticated or demo user.
  - **Request Parameters:**
    - `gameId` (path parameter): ID of the game to delete.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `201` Created

    ```json
    {
      "message": "Game deleted successfully"
    }
    ```

  - **Error Responses:**
    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **GET** `/api/games/:gameId/card`
  - **Description:**
    Obtain the current round card for the specified game.
  - **Request Parameters:**
    - `gameId` (path parameter): Positive integer game ID.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `200` OK

    ```json
    {
      "card": {
        "id": 20,
        "name": "A mouse gets into your backpack",
        "image": "image_20.png"
      },
      "startRound": "2025-06-10T10:00:05.000Z"
    }
    ```

  - **Error Responses:**
    - `400` Bad Request
      - Body (validation errors)
    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **POST** `/api/games/:gameId/guess`
  - **Description:**
    Submit the player's guess for the current round in a game.
  - **Request Parameters:**
    - `gameId` (path parameter): Positive integer game ID.
  - **Request Body:**

    ```json
    {
      "guessedPosition": "Optional integer",
      "endRound": "Optional ISO8601 string"
    }
    ```

  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** 200

    ```json
    {
      "isCorrect": true,
      "gameStatus": 0,
      "card": {
        "id": 20,
        "name": "Un topo ti entra nello zaino",
        "image": "image_20.png",
        "bad_luck_index": 39.5
      }
    }
    ```

  - **Error Responses:**
    - `400` Bad Request
      - Body (validation errors)
    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **GET** `/api/games/:gameId/rounds`
  - **Description:**
    Retrieve all rounds and card data for the specified game.
  - **Request Parameters:**
    - `gameId` (path parameter): Positive integer game ID.
  - **Request Body:**
    None.
  - **Request Headers:**
    - Session cookie or demo session.
  - **Response:** `200` OK

    ```json
    {
      "rounds": [
        {
          "round": null,
          "won": null,
          "cards": [
            {
              "id": 16,
              "name": "Have an argument with your travel companion",
            },
            {
              "id": 25,
              "name": "Get lost in a foreign city with no internet",
            },
            {
              "id": 36,
              "name": "Get a serious sunburn on your first day",
            }
          ]
        },
        {
          "round": 1,
          "won": 1,
          "cards": [
            {
              "id": 20,
              "name": "A mouse gets into your backpack",
            }
          ]
        }
      ]
    }
    ```

  - **Error Responses:**
    - `400` Bad Request
      - Body (validation errors)
    - `500` Internal Server Error

      ```json
      {
        "error": "Internal server error"
      }
      ```

- **GET** `/api/image/:imageName`
  - **Description:**
    Serves static image files stored in the `assets` directory. Used to fetch card images by their filename.
  - **Request Parameters:**
    - `imageName` (path parameter): The filename of the image to retrieve (e.g., `image_01.png`).
  - **Request Body:**
    None.
  - **Response:** `200` OK
    - Returns the image file.
  - **Error Responses:**
    - `404` Not Found  
      - If the requested image does not exist in the `assets` folder.  

## Database Tables

- **Table `users`**
  - **Purpose:** Stores registered user accounts.
  - **Key Columns:**
    - `userId` (INTEGER, PK, auto-increment): Unique user identifier.
    - `email` (TEXT, unique, not null): User's email address.
    - `username` (TEXT, not null): User's display name.
    - `password` (TEXT, not null): Hashed password.
    - `salt` (TEXT, not null): Salt used for password hashing.

- **Table `cards`**
  - **Purpose:** Stores information about game cards.
  - **Key Columns:**
    - `cardId` (INTEGER, PK, auto-increment): Unique card identifier.
    - `name` (TEXT, unique, not null): Card name.
    - `image` (TEXT, not null): Filename or path to card image.
    - `bad_luck_index` (REAL, unique, not null): Numeric value representing the card's "bad luck" score.

- **Table `games`**
  - **Purpose:** Represents individual game sessions.
  - **Key Columns:**
    - `gameId` (INTEGER, PK, auto-increment): Unique game identifier.
    - `userId` (INTEGER, FK to `users.userId`): Registered user who owns the game (nullable if guest).
    - `guestId` (TEXT): Identifier for guest users (non-registered).
    - `status` (INTEGER, not null): Current game status (e.g., in progress, completed).
    - `start_at` (TEXT, not null): Timestamp when the game started.

- **Table `game_cards`**
  - **Purpose:** Links cards to specific games and rounds, tracking gameplay progress.
  - **Key Columns:**
    - `gcId` (INTEGER, PK, auto-increment): Unique identifier for game-card association.
    - `gameId` (INTEGER, FK to `games.gameId`, cascade on delete): The game this card belongs to.
    - `cardId` (INTEGER, FK to `cards.cardId`): The card being played.
    - `round` (INTEGER): The round number in which the card appears.
    - `won` (BOOLEAN): Indicates if the card was correctly guessed or won.
    - `round_start_at` (TEXT, not null): Timestamp when the round started.

## Main React Components

- `AuthProvider` (in [`context/AuthContext.jsx`](./client/src/context/AuthContext.jsx)): Provides global authentication state and methods such as login, logout, and session management to the entire app.
- `NavHeader` (in [`components/NavHeader.jsx`](./client/src/components/NavHeader.jsx)): Main navigation bar containing links and login/logout buttons. <!-- optional dark mode toggle. -->
- `GameBoard` (in [`components/GameBoard.jsx`](./client/src/components/GameBoard.jsx)): Core game interface managing card placement, round progression, timers, and user interactions during gameplay.
- `CardList` (in [`components/CardList.jsx`](./client/src/components/CardList.jsx)): Displays the player’s cards with interactive slots for ordering and placement.
- `CustomCard` (in [`components/CustomCard.jsx`](./client/src/components/CustomCard.jsx)): Renders an individual card with its image, name, and bad luck index.
- `Timer` (in [`components/Timer.jsx`](./client/src/components/Timer.jsx)): Visual countdown timer used during game rounds.
- `LoginForm` (in [`components/LoginForm.jsx`](./client/src/components/LoginForm.jsx)): Handles user login with validation and feedback messages.
- `SignupForm` (in [`components/SignupForm.jsx`](./client/src/components/SignupForm.jsx)): Manages user registration with input validation and error handling.
- `GameHistoryList` (in [`components/GameHistoryList.jsx`](./client/src/components/GameHistoryList.jsx)): Lists previous games with status badges and allows selection for detailed view.
- `RoundRecap` (in [`components/RoundRecap.jsx`](./client/src/components/RoundRecap.jsx)): Displays a summary of rounds and card placements for completed games.

## Screenshot

![ScreenGamePage](../img/ScreenGamePage.png)
![ScreenProfilePage](../img/ScreenProfilePage.png)

## Users Credentials

- Username: **`Test`**, Password: **`test123`**  
  *(User with some games played)*

- Username: **`Player`**, Password: **`player123`**  
  *(User without any games played)*
