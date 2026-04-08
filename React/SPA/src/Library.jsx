import { Routes, Route, Link } from "react-router-dom";
import AdminPanel from "./AdminPanel";
import StudentPortal from "./StudentPortal";

export default function Library() {
  return (
    <div>
        <img src="https://madhurimarawat.github.io/Library-Management-System/Image/Logo.png" alt="library logo" />
        
      <nav>
        <Link to="/">Home</Link> | &nbsp;
        <Link to="/admin">Admin Panel</Link> | &nbsp;
        <Link to="/students">Student Portal</Link>
      </nav>
      <hr />

      <Routes>
        <Route path="/" element={<h2>Welcome to the Library Management System</h2>} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/students" element={<StudentPortal />} />
      </Routes>
    </div>
  );
}