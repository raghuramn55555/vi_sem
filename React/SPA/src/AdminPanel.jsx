import { useState, useEffect } from "react";

export default function AdminPanel() {
  const [book, setBook] = useState("");
  const [books, setBooks] = useState(() => JSON.parse(localStorage.getItem("books")) || []);

  const updateBooks = (updatedBooks) => {
    setBooks(updatedBooks);
    localStorage.setItem("books", JSON.stringify(updatedBooks));
  };

  const addBook = () => {
    if (!book.trim()) {
      alert("Enter book name");
      return;
    }
    updateBooks([...books, book.trim()]);
    setBook("");
  };

  const deleteBook = (index) => {
    updateBooks(books.filter((_, i) => i !== index));
  };

  return (
    <div>
      <h2>Admin Panel</h2>

      <input
        type="text"
        placeholder="Enter Book Name"
        value={book}
        onChange={(e) => setBook(e.target.value)}
      />

      <button onClick={addBook}>Add Book</button>

      <ul>
        {books.map((b, index) => (
          <li key={index}>
            {b}
            <button onClick={() => deleteBook(index)}> Delete </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
