import { useActionState, useContext, useEffect } from "react";
import {
  Form,
  ButtonGroup,
  Button,
  Spinner,
  Container,
  Row,
  Col,
} from "react-bootstrap";
import { useNavigate, Link } from "react-router";

import { AlertMessage } from "./MessageComponent";
import AuthContext from "../context/AuthContext";

function LoginForm(props) {
  const { logIn } = useContext(AuthContext);
  const navigate = useNavigate();

  // useActionState manages form submission state and result
  const [state, formAction, isPending] = useActionState(loginFunction, {
    username: "",
    password: "",
  });

  async function loginFunction(prevState, formData) {
    /* 
    const username = formData.get("username")?.trim();
    const email = formData.get("email")?.trim();

    // Client-side validation: require at least username or email
    if (!username && !email)
      return { error: "Please enter either your username or email." };
    */

    const username = formData.get("usernameOrEmail")?.trim();
    const password = formData.get("password");

    const credentials = {
      // ...(username && { username }),
      // ...(email && { email }),
      username,
      password,
    };

    try {
      await logIn(credentials);
      navigate("/");
      return { success: true };
    } catch (err) {
      console.debug("Error during the login", err);
      return { error: "Login failed. Check your credentials." };
    }
  }

  useEffect(() => {
    if (!props.setMessage) return;
    props.setMessage({
      type: "warning",
      position: "top-center",
      auto_hide: true,
      delay: 1000,
      msg: isPending ? "Please, wait for the server's response..." : null,
    });
  }, [isPending]);

  return (
    <Container>
      <Row className="justify-content-md-center mt-5">
        <Col md={6}>
          <h2 className="mb-4 text-center">Login</h2>

          <AlertMessage
            message={{ type: "danger", msg: state.error ?? null }}
          />
          {/*
            <Form.Group controlId="username" className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                type="text"
                placeholder="Enter username"
                minLength={props.userConfig.min_username}
                disabled={isPending}
                // required
              />
            </Form.Group>
            <p className="text-center my-2">or</p>
            <Form.Group controlId="email" className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="Enter email"
                disabled={isPending}
                // required
              />
            </Form.Group>
            */}
          <Form action={formAction}>
            <Form.Group controlId="usernameOrEmail" className="mb-3">
              <Form.Label>Username or Email</Form.Label>
              <Form.Control
                name="usernameOrEmail"
                type="text"
                placeholder="Enter username or email"
                required
                minLength={props.userConfig.min_username}
                disabled={isPending}
              />
            </Form.Group>
            <Form.Group controlId="password" className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                minLength={props.userConfig.min_password}
                disabled={isPending}
              />
            </Form.Group>

            <p className="mt-3">
              Don't have an account?{" "}
              <Button
                variant="link"
                onClick={() => props.setTab()}
                className="p-0 align-baseline"
              >
                Sign Up
              </Button>
            </p>

            <ButtonGroup className="w-75 mx-auto d-flex justify-content-center">
              <Button type="submit" disabled={isPending}>
                {isPending ? <Spinner animation="border" size="sm" /> : "Login"}
              </Button>
              <Button variant="danger" disabled={isPending} as={Link} to="/">
                Cancel
              </Button>
            </ButtonGroup>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default LoginForm;
