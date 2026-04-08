function FlightItem({ flight, index, deleteFlight, toggleBooked }) {

  return (
    <div className="flight-card">

      <h3>
        {flight.from} → {flight.to}
      </h3>

      <p>Date: {flight.date}</p>

      <p>
        Status: {flight.booked ? "Booked ✅" : "Not Booked ❌"}
      </p>

      <button onClick={() => toggleBooked(index)}>
        {flight.booked ? "Undo" : "Book"}
      </button>

      <button onClick={() => deleteFlight(index)}>
        Cancel
      </button>

    </div>
  );
}

export default FlightItem;