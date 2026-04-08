import { useState, useEffect } from "react";

function MovieList() {

  const [movie, setMovie] = useState("");
  const [movies, setMovies] = useState([]);

  // Load movies from localStorage (Runs once)
  useEffect(() => {
    const storedMovies = JSON.parse(localStorage.getItem("movieList"));

    if (storedMovies) {
      setMovies(storedMovies);
    }
  }, []);

  const addMovie = () => {

    if (movie === "") {
      alert("Enter movie name");
      return;
    }

    const updatedMovies = [...movies, movie];

    setMovies(updatedMovies);
    localStorage.setItem("movieList", JSON.stringify(updatedMovies));

    setMovie("");
  };

  const deleteMovie = (index) => {

    const updatedList = movies.filter((item, i) => i !== index);

    setMovies(updatedList);
    localStorage.setItem("movieList", JSON.stringify(updatedList));
  };

  return (
    <div>

      <h2>🎥 Movie List Page</h2>

      <input
        type="text"
        placeholder="Enter movie name"
        value={movie}
        onChange={(e) => setMovie(e.target.value)}
      />

      <button onClick={addMovie}>Add</button>

      <ul>
        {movies.map((item, index) => (
          <li key={index}>
            {item}
            <button onClick={() => deleteMovie(index)}>❌</button>
          </li>
        ))}
      </ul>

    </div>
  );
}

export default MovieList;