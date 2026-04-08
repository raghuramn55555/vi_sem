import SayHello from './Sayhello.jsx'
import SayHi from './SayHi.jsx'
import Counter from './Counter.jsx'
import TitleProps from './Props.jsx'
import Form from './Form.jsx'
import UnCtrlForm from './UnCtrlForm.jsx'
import MovieList from './MovieList.jsx'
import { Routes, Route, Link } from "react-router-dom";
import './App.css'

function App() {
  return (
    <div style={{ padding: "20px" }}>

      <h1>React Components Demo</h1>

      <hr />

      {/* Functional Component */}
      <h2>1. Functional Component</h2>
      <SayHello />

      <hr />

      {/* Class Component */}
      <h2>2. Class Component</h2>
      <SayHi />

      <hr />

      {/* Counter Component */}
      <h2>3. Counter (useState Hook)</h2>
      <Counter />

      <hr />

      {/* Props Component */}
      <h2>4. Props Example</h2>
      <TitleProps title="This is Title using Props" />

      <hr />

      {/* Controlled Form */}
      <h2>5. Controlled Form (Using State)</h2>
      <Form />

      <hr />

      {/* Uncontrolled Form */}
      <h2>6. Uncontrolled Form</h2>
      <UnCtrlForm />

      <hr />


      {/* Movie List */}

      <h1>React Movie App Using Router</h1>

      {/* Navigation */}
      <nav>
        <Link to="/">Home</Link> | 
        <Link to="/movies"> Movie List</Link>
      </nav>

      <hr />

      {/* Routes */}
      <Routes>

        <Route
          path="/"
          element={<h2>Welcome to Movie Application 🎬</h2>}
        />

        <Route
          path="/movies"
          element={<MovieList />}
        />

      </Routes>

    </div>
  );
}

export default App;
