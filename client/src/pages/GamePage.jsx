import "bootstrap-icons/font/bootstrap-icons.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Button, Container, Spinner } from "react-bootstrap";
import dayjs from "dayjs";

import GameBoard from "../components/GameBoard";
import { AlertMessage, GameMessage } from "../components/MessageComponent";
import CardList from "../components/CardList";

import API, { GAME_STATUS } from "../services/API.mjs";

function GamePage() {
  const navigate = useNavigate();

  const [gameCreated, setGameCreated] = useState(null);
  const [cardToGuess, setCardToGuess] = useState(null);
  const [playerCards, setPlayerCards] = useState([]);

  const [roundStarted, setRoundStarted] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(undefined);

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [gameState, setGameState] = useState("createGame");

  const deleteGames = async () => {
    setError(null);
    try {
      await API.deleteAllGames();
    } catch (err) {
      console.debug("Error deleting games", err);
      setError("Failed to delete games.");
    }
  };

  // Delete all pending games
  useEffect(() => {
    deleteGames();
  }, []);

  // Confirm create game and fetch cards
  const handleCreateGame = async () => {
    setResult(null);
    setLoading(true);
    setError(null);

    setGameState(null);
    try {
      const data = await API.createGame();
      setGameCreated(data.gameId);
      setPlayerCards(data.cards || []);
      setGameState("startRound");
    } catch (err) {
      console.debug("Error creating game", err);
      setError("Failed to create game. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Confirm start round and fetch new data
  const handleStartRound = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await API.getNewCard(gameCreated);
      setCardToGuess(data.card || {});
      setSelectedSlot(undefined);
      setRoundStarted(true);
      setGameState(null);
    } catch (err) {
      console.debug("Error getting a new card:", err);
      setError("Failed to get a new card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handler for slot selection
  const handleSlotClick = (index) => {
    setSelectedSlot(index === selectedSlot ? undefined : index);
  };

  // End round handler
  const handleEndRound = async () => {
    if (result) return;

    setLoading(true);
    setError(null);
    setRoundStarted(false);

    try {
      const data = await API.sendGuess(gameCreated, {
        guessedPosition: selectedSlot,
        endRound: dayjs().toISOString(),
      });

      if (data.isCorrect)
        setPlayerCards([
          ...playerCards.slice(0, selectedSlot),
          data.card,
          ...playerCards.slice(selectedSlot),
        ]);

      setResult({
        isCorrect: data.isCorrect,
        gameStatus: data.gameStatus,
        message: data.isCorrect ? "Correct guess!" : "Wrong guess!",
      });
      setCardToGuess(null);
      setGameState("roundResult");
    } catch (err) {
      console.debug("Error during the card guess process:", err);
      setError("Failed to process guess. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = async () => {
    const getFinalMessage = (gameStatus) => {
      switch (gameStatus) {
        case GAME_STATUS.won:
          return "Congratulations! You won the game! 🏆";
        case GAME_STATUS.lost:
          return "Better luck next time!";
        case GAME_STATUS.demo:
          return "Demo session ended. Thanks for trying the game!";
        case GAME_STATUS.in_progress:
          return "Game is still in progress.";
        default:
          return "Game over. Thanks for playing!";
      }
    };

    if (result.gameStatus === GAME_STATUS.in_progress) {
      setResult(null);
      setGameState("startRound");
    } else {
      // You can include final game status or message
      setResult({
        isGameOver: true,
        finalMessage: getFinalMessage(result.gameStatus),
      });

      setLoading(true);
      try {
        const { playerCards } = await API.getGameData(gameCreated);
        setPlayerCards(playerCards);
      } catch (err) {
        console.debug("Error getting the cards:", err);
        setError("Failed to obtain the cards.");
      } finally {
        setLoading(false);
      }

      setGameState("gameOver");
      deleteGames();
    }
  };

  const gameMessages = {
    createGame: {
      message: {
        title: (
          <>
            <i className="bi bi-play-circle-fill mb-3" size={48} />
            {" Start New Game"}
          </>
        ),
        msg: "Are you sure you want to create a new game?",
      },
      primaryBt: (
        <Button variant="primary" onClick={handleCreateGame} disabled={loading}>
          {loading ? (
            <>
              <Spinner animation="border" />
              {" Loading..."}
            </>
          ) : (
            "Yes, Create Game"
          )}
        </Button>
      ),
      secondaryBt: (
        <Button variant="outline-danger" onClick={() => navigate("/")}>
          Cancel
        </Button>
      ),
    },

    startRound: {
      message: {
        title: (
          <>
            <i className="bi bi-play-circle-fill" size={28} />
            {" Ready to Start?"}
          </>
        ),
        msg: (
          <>
            Your game is ready!
            <br />
            Click <strong>Start Round</strong> when you're set.
          </>
        ),
      },
      primaryBt: (
        <Button variant="primary" onClick={handleStartRound}>
          Start Round
        </Button>
      ),
    },

    roundResult: {
      message: {
        title: result?.isCorrect ? "Well done!" : "Oops!",
        msg: result?.message,
      },
      primaryBt: (
        <Button variant="primary" onClick={handleProceed}>
          {result?.isCorrect ? "Next Round" : "Next"}
        </Button>
      ),
    },

    gameOver: {
      message: {
        title: "Game Over",
        msg: result?.finalMessage || "Thanks for playing!",
      },
      size: "xl",
      components: (
        <Container fluid className="py-4">
          <h2 className="mb-4">Game Summary</h2>
          <CardList cards={playerCards} />
        </Container>
      ),
      primaryBt: (
        <Button variant="primary" onClick={handleCreateGame} disabled={loading}>
          {loading ? (
            <>
              <Spinner animation="border" />
              {" Loading..."}
            </>
          ) : (
            "Start New Game"
          )}
        </Button>
      ),
      secondaryBt: (
        <Button variant="outline-danger" onClick={() => navigate("/")}>
          Exit
        </Button>
      ),
    },
  };

  return (
    <>
      {error && <AlertMessage message={{ type: "danger", msg: error }} />}
      {gameState && <GameMessage {...gameMessages[gameState]} />}

      <GameBoard
        initialSeconds={30}
        roundStarted={roundStarted}
        onEndRound={handleEndRound}
        cardToGuess={cardToGuess}
        playerCards={playerCards}
        onSlotClick={handleSlotClick}
        selectedSlot={selectedSlot}
      />
    </>
  );
}

export default GamePage;
