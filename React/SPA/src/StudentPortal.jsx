import { useState, useEffect } from "react";

export default function StudentPortal() {
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);

  useEffect(() => {
    const storedBooks = JSON.parse(localStorage.getItem("books")) || [];
    setBooks(storedBooks);
  }, []);

  const issueBook = (book) => {
    if (issuedBooks.includes(book)) {
      alert("Book already issued!");
      return;
    }

    const updatedIssued = [...issuedBooks, book];
    setIssuedBooks(updatedIssued);
  };

  const returnBook = (book) => {
    setIssuedBooks(issuedBooks.filter(b => b !== book));
  };

  return (
    <div>
      <h2>Student Portal</h2>
      <div>
          <h3>Available Books</h3>
        <ul>
          {books.map((b, index) => (
            <li key={index}>
              {b}
              <button onClick={() => issueBook(b)}> Issue </button>
            </li>
          ))}
        </ul>

        <h3>Issued Books</h3>
        <ul>
          {issuedBooks.map((b, index) => (
            <li key={index}>
              {b}
              <button onClick={() => returnBook(b)}> Return </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
