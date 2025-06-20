import { Container, Button } from "react-bootstrap";

import Card from "./CustomCard";

function SlotPlacement(props) {
  const isSelected = props.selectedSlot === props.slotIndex;

  return (
    <Button
      variant={isSelected ? "primary" : "outline-secondary"}
      onClick={() => props.onSlotClick(props.slotIndex)}
      title={`Place card here`}
      className="d-flex justify-content-center align-items-center rounded"
      style={{
        minWidth: 45,
        minHeight: 75,
      }}
    />
  );
}

function CardList(props) {
  const cardsToRender =
    props.cards && props.cards.length > 0
      ? props.cards
      : [undefined, undefined, undefined];
  const slotsCount = cardsToRender.length + 1;

  return (
    <Container
      fluid
      className="p-4 d-flex justify-content-around"
      style={{ overflowX: "auto" }} // Enable horizontal scrolling
    >
      <div className="d-inline-flex justify-content-center align-items-around gap-3">
        {[...Array(slotsCount)].map((_, slotIndex) => (
          <div key={slotIndex} className="d-flex align-items-center gap-3">
            {props.onSlotClick && (
              <SlotPlacement
                slotIndex={slotIndex}
                selectedSlot={props.selectedSlot}
                onSlotClick={props.onSlotClick}
              />
            )}
            {/* Render card after slot except after the last slot */}
            {slotIndex < cardsToRender.length && (
              <Card card={cardsToRender[slotIndex]} />
            )}
          </div>
        ))}
      </div>
    </Container>
  );
}

export default CardList;
