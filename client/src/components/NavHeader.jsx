import "bootstrap-icons/font/bootstrap-icons.css";
import { useContext /*, useEffect, useState */ } from "react";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { useNavigate, Link } from "react-router";

import AuthContext from "../context/AuthContext";

function NavHeader() {
  const { user, logOut } = useContext(AuthContext);
  const navigate = useNavigate();

  /* 
  const [darkMode, setDarkMode] = useState(false); // set initial theme to light
  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute("data-bs-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-bs-theme");
    }
  }, [darkMode]);
  */

  const handleLogout = async () => {
    await logOut();
    navigate("/");
  };

  return (
    <>
      <Navbar expand="md" className="bg-body-tertiary py-2">
        <Container fluid className="d-flex align-items-center">
          <Navbar.Brand as={Link} to="/">
            <h2>Stuff Happens</h2>
          </Navbar.Brand>
          <Navbar.Collapse id="navbarScroll" className="order-1 order-md-0">
            <Nav variant="tabs" navbarScroll>
              <Nav.Item>
                <Nav.Link as={Link} to="/">
                  Home
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link as={Link} to="/game">
                  Game
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link as={Link} to="/profile" disabled={!user}>
                  Profile
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Navbar.Collapse>
          <div className="d-flex align-items-center ms-auto order-0 order-md-1">
            {/* 
            <Button
              variant={darkMode ? "outline-light" : "outline-dark"}
              onClick={() => setDarkMode((prev) => !prev)}
              className="me-2"
            >
              {darkMode ? (
                <i className="bi bi-sun-fill"></i>
              ) : (
                <i className="bi bi-moon-stars-fill"></i>
              )}
            </Button> 
            */}
            {user ? (
              <Button
                onClick={handleLogout}
                variant="outline-danger"
                className="me-2"
              >
                Logout
              </Button>
            ) : (
              <Button as={Link} to="/login" variant="primary" className="me-2">
                Login
              </Button>
            )}
            <Navbar.Toggle aria-controls="navbarScroll" />
          </div>
        </Container>
      </Navbar>
    </>
  );
}

export default NavHeader;
