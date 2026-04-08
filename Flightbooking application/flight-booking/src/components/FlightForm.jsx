    import { useState } from "react";

    function FlightForm({ addFlight }) {

    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [date, setDate] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        const flight = {
        from,
        to,
        date,
        booked: false
        };

        addFlight(flight);

        setFrom("");
        setTo("");
        setDate("");
    };

    return (
        <form onSubmit={handleSubmit}>

        <input
            type="text"
            placeholder="From"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
        />

        <input
            type="text"
            placeholder="To"
            value={to}
            onChange={(e) => setTo(e.target.value)}
        />

        <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
        />

        <button>Add Flight</button>

        </form>
    );
    }

    export default FlightForm;