import { useState, useEffect } from "react";
import { Card, Placeholder } from "react-bootstrap";

import image_placeholder from "/image_placeholder.png";
import API from "../services/API.mjs";

function CustomCard(props) {
  const [imgSrc, setImgSrc] = useState(null);

  useEffect(() => {
    if (!(props.card && props.card.imgName)) {
      setImgSrc(image_placeholder);
      return;
    }

    async function fetchImage() {
      try {
        const img = await API.getImage(props.card.imgName);
        setImgSrc(img);
      } catch (error) {
        console.debug("Failed to fetch image:", error);
        setImgSrc(image_placeholder);
      }
    }
    fetchImage();
  }, [props.card?.imgName]);

  const getColorByIndex = (index) => {
    if (!index) return;
    if (index <= 33) return "text-success";
    if (index <= 66) return "text-warning";
    return "text-danger";
  };

  return (
    <div className="d-flex justify-content-around">
      <Card
        className="mx-auto position-relative bg-body-tertiary"
        style={{
          maxWidth: 300,
          minWidth: 100,
          boxShadow: "0 4px 16px rgba(128, 128, 128, 0.5)",
        }}
      >
        {props.card ? (
          <Card.Body>
            <Card.Title className="text-center fw-bold">
              {props.card.title}
            </Card.Title>
            <Card.Img
              src={imgSrc}
              alt={props.card.title}
              className="img-fluid"
            />
            <div className="w-100 text-center mt-2">
              <div className="small text-secondary">BAD LUCK INDEX</div>
              <div
                className={`display-5 fw-bold ${getColorByIndex(
                  props.card.indexValue
                )}`}
              >
                {props.card.indexValue ?? "??"}
              </div>
            </div>
          </Card.Body>
        ) : (
          <Card.Body>
            <Placeholder
              as={Card.Title}
              animation="glow"
              className="text-center fw-bold"
              style={{ width: "40%", margin: "0 auto" }}
            >
              <Placeholder xs={12} />
            </Placeholder>

            <Card.Img src={imgSrc} className="img-fluid" />
            <div className="w-100 text-center mt-2">
              <Placeholder
                as="div"
                animation="glow"
                style={{ width: "100%", margin: "0 auto" }}
              >
                <div className="mb-2">
                  <Placeholder style={{ width: "30%" }} />
                </div>
                <div>
                  <Placeholder style={{ width: 40, height: 40 }} />
                </div>
              </Placeholder>
            </div>
          </Card.Body>
        )}
      </Card>
    </div>
  );
}

export default CustomCard;
