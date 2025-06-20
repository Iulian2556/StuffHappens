import { Container, Row, Col, Button } from "react-bootstrap";
import Card from "./CustomCard";
import CardList from "./CardList";
import Timer from "./Timer";

import { AlertMessage } from "./MessageComponent";

function GameBoard(props) {
  return (
    <Container fluid className="d-flex flex-column align-items-center">
      {/* Timer and Status */}
      <Row className="mb-4 w-100 justify-content-center">
        <Col xs="auto" className="text-center">
          {props.roundStarted && (
            <AlertMessage
              message={{
                type: "secondary",
                msg: "Round in progress: Select a slot and confirm your placement.",
              }}
            />
          )}

          <h3>Game Timer</h3>
          <Timer
            initialSeconds={props.initialSeconds}
            isRunning={props.roundStarted}
            onExpire={props.onEndRound}
          />
        </Col>
      </Row>

      {/* Card to guess */}
      <Row className="mb-4 w-100 justify-content-center">
        <Col xs="auto" className="text-center">
          <h4 className="mb-3">Card to Place</h4>
          <Card card={props.cardToGuess} />
        </Col>
      </Row>

      {props.roundStarted && (
        <Button
          variant="primary"
          className="mt-3"
          disabled={props.selectedSlot == null}
          onClick={props.onEndRound}
        >
          Confirm Placement
        </Button>
      )}

      {/* Player's cards with placement slots */}
      <Row className="w-100 justify-content-center">
        <Col xs={12}>
          <CardList
            cards={props.playerCards}
            onSlotClick={props.onSlotClick}
            selectedSlot={props.selectedSlot}
          />
        </Col>
      </Row>
    </Container>
  );
}

export default GameBoard;
