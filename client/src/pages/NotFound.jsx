import { Container } from "react-bootstrap";

function NotFound() {
  return (
    <Container className="text-center mt-5">
      <h2>404 - Page Not Found</h2>
      <p>
        The page you are looking for does not exist. Go back to{" "}
        <a href="/">Home</a>.
      </p>
    </Container>
  );
}

export default NotFound;
