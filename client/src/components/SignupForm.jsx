import { useActionState, useEffect } from "react";
import { Form, Button, Spinner, Container, Row, Col } from "react-bootstrap";

import { AlertMessage } from "./MessageComponent";
import API from "../services/API.mjs";

function SignupForm(props) {
  // useActionState manages form submission state and result
  const [state, formAction, isPending] = useActionState(signupFunction, {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  async function signupFunction(prevState, formData) {
    const username = formData.get("username")?.trim();
    const email = formData.get("email")?.trim();
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      return { error: "Passwords do not match." };
    }

    const credentials = { username, email, password };

    try {
      // Call your API signup endpoint
      await API.signUp(credentials);
      if (props.setMessage)
        props.setMessage({
          type: "success",
          position: "top-center",
          auto_hide: true,
          delay: 500,
          msg: isPending ? "Please wait while we create your account..." : null,
        });
      props.setTab();
      return { success: true };
    } catch (error) {
      console.debug("Error during the signup", error);
      return { error: "Signup failed. Please try again." };
    }
  }

  useEffect(() => {
    if (!props.setMessage) return;
    props.setMessage({
      type: "warning",
      position: "top-center",
      auto_hide: true,
      delay: 500,
      msg: isPending ? "Please wait while we create your account..." : null,
    });
  }, [isPending]);

  return (
    <Container>
      <Row className="justify-content-md-center mt-5">
        <Col md={6}>
          <h2 className="mb-4 text-center">Sign Up</h2>

          <AlertMessage
            message={{ type: "danger", msg: state.error ?? null }}
          />

          <Form action={formAction}>
            <Form.Group controlId="email" className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                placeholder="Enter your email"
                required
                disabled={isPending}
              />
            </Form.Group>

            <Form.Group controlId="username" className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                type="text"
                placeholder="Choose a username"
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
                placeholder="Create a password"
                required
                minLength={props.userConfig.min_password}
                disabled={isPending}
              />
            </Form.Group>

            <Form.Group controlId="confirmPassword" className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                required
                minLength={props.userConfig.min_password}
                disabled={isPending}
              />
            </Form.Group>

            <p className="mt-3">
              {"Already have an account? "}
              <Button
                variant="link"
                onClick={() => props.setTab()}
                className="p-0 align-baseline"
              >
                Log In
              </Button>
            </p>

            <Container>
              <Button type="submit" disabled={isPending} className="w-50">
                {isPending ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  "Sign Up"
                )}
              </Button>
              <Button
                variant="danger"
                disabled={isPending}
                className="my-2 w-50"
                onClick={() => props.setTab()}
              >
                Cancel
              </Button>
            </Container>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default SignupForm;
