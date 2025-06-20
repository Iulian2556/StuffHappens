import { useEffect, useState } from "react";
import { Row, Col, Spinner, Alert } from "react-bootstrap";
import dayjs from "dayjs";

import GameHistoryList from "../components/GameHistoryList";
import RoundRecap from "../components/RoundRecap";
import { AlertMessage } from "../components/MessageComponent";

import API, { GAME_STATUS } from "../services/API.mjs";

let didInit = false;

function ProfilePage() {
  const [games, setGames] = useState(null);
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [loadingRounds, setLoadingRounds] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function deleteGames() {
      setError(null);
      try {
        await API.deleteAllGames();
      } catch (err) {
        console.debug("Error deleting games", err);
        setError("Failed to delete games.");
      }
    }

    async function loadGames() {
      setLoadingGames(true);
      setError(null);
      setSelectedGameId(null);
      try {
        const data = await API.getGames();
        if (data.length > 0) {
          const playedGames = data
            .filter((g) => g.status !== GAME_STATUS.in_progress)
            .sort((a, b) => dayjs(b.date) - dayjs(a.date));
          setSelectedGameId(playedGames[0].id); // Select last game by default
          setGames(playedGames);
        } else setGames([]);
      } catch (err) {
        console.debug("Error getting the games", err);
        setError("Failed to load games.");
      } finally {
        setLoadingGames(false);
      }
    }

    /*
    if (games) return;
    deleteGames(); // Delete all pending games
    loadGames(); // Fetch games on mount
    
    */

    if (!didInit) {
      didInit = true;
      deleteGames(); // Delete all pending games
    } else loadGames(); // Fetch games on mount
  }, []);

  // Fetch rounds when selectedGameId changes
  useEffect(() => {
    if (!selectedGameId) {
      setRounds([]);
      return;
    }
    async function loadRounds() {
      setLoadingRounds(true);
      setError(null);
      try {
        const data = await API.getGameRounds(selectedGameId);
        setRounds(data);
      } catch (err) {
        console.debug("Error getting game rounds:", err);
        setError("Failed to load rounds.");
      } finally {
        setLoadingRounds(false);
      }
    }

    loadRounds();
  }, [selectedGameId]);

  return (
    <Row>
      <AlertMessage message={{ type: "danger", msg: error }} />
      <Col
        md={4}
        className="border-end"
        style={{ maxHeight: "80vh", overflowY: "auto" }}
      >
        <h3>Your Games</h3>
        {loadingGames && <Spinner animation="border" />}
        {!loadingGames && !error && (
          <GameHistoryList
            games={games}
            selectedGameId={selectedGameId}
            onSelectGame={setSelectedGameId}
          />
        )}
      </Col>
      <Col md={8} style={{ maxHeight: "80vh", overflowY: "auto" }}>
        <h3>Game Rounds</h3>
        {loadingRounds && <Spinner animation="border" />}
        {!loadingRounds && !error && selectedGameId && (
          <RoundRecap rounds={rounds} />
        )}
        {!selectedGameId && <p>Select a game to see its rounds.</p>}
      </Col>
    </Row>
  );
}

export default ProfilePage;
