import { useState } from "react";
import FlightForm from "./components/FlightForm";
import FlightList from "./components/FlightList";
import "./index.css";

function App() {
  const [flights, setFlights] = useState([]);

  const addFlight = (flight) => {
    setFlights([...flights, flight]);
  };

  const deleteFlight = (index) => {
    const updated = flights.filter((_, i) => i !== index);
    setFlights(updated);
  };

  const toggleBooked = (index) => {
    const updated = [...flights];
    updated[index].booked = !updated[index].booked;
    setFlights(updated);
  };

  return (
    <div className="container">
      <h1>✈️ Flight Booking Engine</h1>

      <FlightForm addFlight={addFlight} />

      <FlightList
        flights={flights}
        deleteFlight={deleteFlight}
        toggleBooked={toggleBooked}
      />
    </div>
  );
}

export default App;
