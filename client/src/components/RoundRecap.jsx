import { Table, Badge } from "react-bootstrap";

function RoundRecap(props) {
  if (!props.rounds) {
    return <p>No card data available for this game.</p>;
  }

  return (
    <Table striped bordered hover size="sm" responsive>
      <thead>
        <tr>
          <th>Round</th>
          <th>Status</th>
          <th>Card Name</th>
        </tr>
      </thead>
      <tbody>
        {props.rounds.map((r) => {
          const roundLabel = r.round === null ? "Initial" : r.round;
          let statusLabel;
          let badgeVariant;

          if (r.round === null) {
            statusLabel = "Initial";
            badgeVariant = "secondary";
          } else if (r.won === 1) {
            statusLabel = "Won";
            badgeVariant = "success";
          } else if (r.won === 0) {
            statusLabel = "Lost";
            badgeVariant = "danger";
          } else {
            statusLabel = "Unknown";
          }

          return r.cards.map((c) => {
            return (
              <tr key={c.id}>
                <td>{roundLabel}</td>
                <td>
                  <Badge bg={badgeVariant}>{statusLabel}</Badge>
                </td>
                <td>{c.name}</td>
              </tr>
            );
          });
        })}
      </tbody>
    </Table>
  );
}

export default RoundRecap;
