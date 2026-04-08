import FlightItem from "./FlightItem";

function FlightList({ flights, deleteFlight, toggleBooked }) {

  return (
    <div>

      {flights.length === 0 && <p>No Flights Added</p>}

      {flights.map((flight, index) => (
        <FlightItem
          key={index}
          flight={flight}
          index={index}
          deleteFlight={deleteFlight}
          toggleBooked={toggleBooked}
        />
      ))}

    </div>
  );
}

export default FlightList;