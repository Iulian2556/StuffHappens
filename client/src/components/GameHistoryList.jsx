import { ListGroup, Badge } from "react-bootstrap";
import dayjs from "dayjs";

import { GAME_STATUS } from "../services/API.mjs";

function GameHistoryList(props) {
  if (!props?.games || props.games.length === 0) {
    return <p>No games played yet.</p>;
  }

  const badgeMap = {
    [GAME_STATUS.won]: <Badge bg="success">WON</Badge>,
    [GAME_STATUS.lost]: <Badge bg="danger">LOST</Badge>,
    [GAME_STATUS.in_progress]: <Badge bg="warning">IN PROGRESS</Badge>,
  };

  return (
    <ListGroup>
      {props.games.map((game) => {
        return (
          <ListGroup.Item
            key={game.id}
            action
            active={game.id === props.selectedGameId}
            aria-current={game.id === props.selectedGameId ? "true" : undefined}
            onClick={() => props.onSelectGame(game.id)}
            style={{ cursor: "pointer" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>
                  {game.date
                    ? dayjs(game.date).format("YYYY-MM-DD HH:mm")
                    : "Unknown date"}
                </strong>
                <br />
                <small>Total cards: {game.cardWon}</small>
              </div>
              {badgeMap[game.status] || <Badge bg="secondary">NOT FOUND</Badge>}
            </div>
          </ListGroup.Item>
        );
      })}
    </ListGroup>
  );
}

export default GameHistoryList;
