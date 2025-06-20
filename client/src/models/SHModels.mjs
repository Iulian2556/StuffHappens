import dayjs from "dayjs";

export function Card(id, title, imgName = undefined, indexValue = undefined) {
  this.id = id;
  this.title = title;
  this.imgName = imgName;
  this.indexValue = indexValue;
}

export function Game(
  id,
  userId = null,
  guestId = null,
  status,
  date = undefined,
  cardWon = undefined
) {
  this.id = id;
  this.userId = userId;
  this.guestId = guestId;
  this.status = status;
  this.date = dayjs(date ?? undefined);
  this.cardWon = cardWon;
}

export function Round(round, won, cards) {
  this.round = round;
  this.won = won;
  this.cards = cards;
}
