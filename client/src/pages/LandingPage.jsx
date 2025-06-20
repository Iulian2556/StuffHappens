import { useContext } from "react";
import { Link } from "react-router";
import { Container, Row, Col, Button, Card } from "react-bootstrap";

import AuthContext from "../context/AuthContext";

function LandingPage() {
  const { user } = useContext(AuthContext);

  return (
    <>
      <Container fluid className="my-5">
        <Row className="justify-content-center text-center">
          <Col md={8}>
            <h1 className="mb-4">
              Welcome <strong>{user?.username}</strong> to Stuff Happens
            </h1>
            <p className="lead mb-4">
              Stuff Happens is a fun and challenging card game where you guess
              the order of cards based on their <strong>bad luck index</strong>.
              Test your intuition and luck in an exciting gameplay experience!
            </p>

            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Button
                as={Link}
                to={user ? "/game" : "/login"}
                variant="primary"
                size="md"
              >
                {user ? "Play Game" : "Login / Sign Up"}
              </Button>
              <Button
                as={Link}
                to={user ? "/profile" : "/game"}
                variant="outline-primary"
                size="md"
              >
                {user ? "Profile" : "Play Demo Round"}
              </Button>
            </div>
          </Col>
        </Row>

        <Row className="justify-content-center mt-5">
          <Col md={6}>
            <Card>
              <Card.Body>
                <Card.Title>How to Play</Card.Title>
                <Card.Text>
                  The goal is to place cards in the correct order based on their
                  bad luck index. You have 30 seconds per turn to decide where
                  to place the card. Win rounds to collect cards and win the
                  game!
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
}

export default LandingPage;
