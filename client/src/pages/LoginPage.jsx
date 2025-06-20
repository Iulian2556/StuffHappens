import { useState } from "react";
import { Container, Row, Col, Nav, Tab } from "react-bootstrap";

import LoginForm from "../components/LoginForm";
import SignupForm from "../components/SignupForm";
import { PopUpMessage } from "../components/MessageComponent";

const USER_CONFIG = { min_username: 3, min_password: 5 };

function LoginPage() {
  const [key, setKey] = useState("login");
  const [message, setMessage] = useState(null);

  return (
    <Container className="mt-5">
      <PopUpMessage message={message} />
      <Row className="justify-content-center">
        <Col>
          <Tab.Container activeKey={key} onSelect={(k) => setKey(k)}>
            <Nav variant="tabs" className="justify-content-center">
              <Nav.Item>
                <Nav.Link eventKey="login">Login</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="signup">Sign Up</Nav.Link>
              </Nav.Item>
            </Nav>

            <Tab.Content>
              <Tab.Pane eventKey="login">
                <LoginForm
                  userConfig={USER_CONFIG}
                  setMessage={setMessage}
                  setTab={() => setKey("signup")}
                />
              </Tab.Pane>
              <Tab.Pane eventKey="signup">
                <SignupForm
                  userConfig={USER_CONFIG}
                  setMessage={setMessage}
                  setTab={() => setKey("login")}
                />
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        </Col>
      </Row>
    </Container>
  );
}

export default LoginPage;
