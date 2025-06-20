import { useState, useEffect } from "react";
import {
  Container,
  Alert,
  Toast,
  ToastContainer,
  Modal,
} from "react-bootstrap";

export function AlertMessage(props) {
  const [show, setShow] = useState(null);

  useEffect(() => {
    setShow(props.message?.msg != null);
  }, [props.message?.msg]);

  return (
    <Container fluid>
      {props.message && (
        <Alert
          variant={props.message.type}
          show={show}
          dismissible={props.message.hide}
          onClose={() => setShow(false)}
          className="mt-3"
        >
          {props.message.msg}
        </Alert>
      )}
    </Container>
  );
}

export function PopUpMessage(props) {
  const [show, setShow] = useState(props.message?.msg != null);

  useEffect(() => {
    setShow(props.message?.msg != null);
  }, [props.message?.msg]);

  return (
    <Container fluid>
      {props.message && (
        <ToastContainer className="p-3" position={props.message.position}>
          <Toast
            onClose={() => {
              setShow(false);
              if (props.onClose) props.onClose();
              return;
            }}
            bg={props.message.type}
            show={show}
            autohide={props.message.auto_hide || false}
            delay={props.message.delay ?? 3000}
            className="d-inline-block m-1"
          >
            <Toast.Header>
              <strong className="me-auto">
                {props.message.title || "Notification"}
              </strong>
            </Toast.Header>
            <Toast.Body
              className={props.message.type === "dark" ? "text-white" : ""}
            >
              {props.message.msg}
            </Toast.Body>
          </Toast>
        </ToastContainer>
      )}
    </Container>
  );
}

export function GameMessage(props) {
  const [show, setShow] = useState(null);

  useEffect(() => {
    setShow(props.message?.msg != null);
  }, [props.message?.msg]);

  return (
    <>
      <Modal
        show={show}
        // onHide={props.handleClose}
        size={props.size}
        centered
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="border-0">
          <Modal.Title className="text-primary fw-bold">
            {props.message.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center fs-5 mb-3">
          {props.message.msg}
          {props.components}
        </Modal.Body>
        <Modal.Footer className="justify-content-center border-0">
          {props.secondaryBt}
          {props.primaryBt}
        </Modal.Footer>
      </Modal>
    </>
  );
}
