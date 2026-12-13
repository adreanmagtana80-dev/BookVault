
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import "./App.css";

function App() {
  useEffect(() => {
  async function testConnection() {
    const { error } = await supabase
      .from("books")
      .select("*")
      .limit(1);

    if (error) {
      console.log("Supabase connection error:", error.message);
    } else {
      console.log("Supabase connected successfully!");
    }
  }

  testConnection();
}, []);
  const [activePage, setActivePage] = useState("Dashboard");
  const [role, setRole] = useState("Admin");
  const [search, setSearch] = useState("");

  const [books, setBooks] = useState([
    { id: 1, title: "Introduction to Programming", author: "John Smith", category: "Technology", status: "Available" },
    { id: 2, title: "Web Development Basics", author: "Mary Johnson", category: "Technology", status: "Borrowed" },
    { id: 3, title: "Database Management", author: "Robert Lee", category: "Education", status: "Available" },
    { id: 4, title: "Computer Networking", author: "David Brown", category: "Technology", status: "Available" },
  ]);

  const [members, setMembers] = useState([
    { id: 1, name: "Juan Dela Cruz", email: "juan@gmail.com", course: "BSIT" },
    { id: 2, name: "Maria Santos", email: "maria@gmail.com", course: "BSCS" },
    { id: 3, name: "Pedro Reyes", email: "pedro@gmail.com", course: "BSIT" },
  ]);

  const [transactions, setTransactions] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [selectedMember, setSelectedMember] = useState("");
  const [selectedBook, setSelectedBook] = useState("");

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email} ${member.course}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const filteredTransactions = transactions.filter((item) =>
    `${item.member} ${item.book} ${item.status}`
      .toLowerCase().includes(search.toLowerCase())
  );

  function addBook() {
    if (!newTitle.trim() || !newAuthor.trim()) {
      alert("Please enter the book title and author.");
      return;
    }

    setBooks([...books, {
      id: Date.now(),
      title: newTitle,
      author: newAuthor,
      category: "General",
      status: "Available",
    }]);

    setNewTitle("");
    setNewAuthor("");
  }

  function deleteBook(id) {
    setBooks(books.filter((book) => book.id !== id));
  }

  function addMember() {
    if (!newName.trim() || !newEmail.trim() || !newCourse.trim()) {
      alert("Please complete all member information.");
      return;
    }

    setMembers([...members, {
      id: Date.now(),
      name: newName,
      email: newEmail,
      course: newCourse,
    }]);

    setNewName("");
    setNewEmail("");
    setNewCourse("");
  }

  function editMember(member) {
    const name = prompt("Enter member name:", member.name);
    if (name === null) return;
    const email = prompt("Enter member email:", member.email);
    if (email === null) return;
    const course = prompt("Enter member course:", member.course);
    if (course === null) return;

    if (!name.trim() || !email.trim() || !course.trim()) {
      alert("Member information cannot be empty.");
      return;
    }

    setMembers(members.map((item) =>
      item.id === member.id ? { ...item, name, email, course } : item
    ));
  }

  function deleteMember(id) {
    if (window.confirm("Are you sure you want to delete this member?")) {
      setMembers(members.filter((member) => member.id !== id));
    }
  }

  function borrowBook() {
    const member = members.find((item) => item.id === Number(selectedMember));
    const book = books.find((item) => item.id === Number(selectedBook));

    if (!member || !book) {
      alert("Please select a member and an available book.");
      return;
    }

    if (book.status !== "Available") {
      alert("This book is not available.");
      return;
    }

    setTransactions([...transactions, {
      id: Date.now(),
      member: member.name,
      book: book.title,
      bookId: book.id,
      date: new Date().toLocaleDateString(),
      status: "Pending",
    }]);

    setSelectedMember("");
    setSelectedBook("");
    alert("Borrow request submitted!");
  }

  function approveBorrow(id) {
    const transaction = transactions.find((item) => item.id === id);

    setTransactions(transactions.map((item) =>
      item.id === id ? { ...item, status: "Approved" } : item
    ));

    setBooks(books.map((book) =>
      book.id === transaction.bookId
        ? { ...book, status: "Borrowed" }
        : book
    ));
  }

  function returnBook(id) {
    const transaction = transactions.find((item) => item.id === id);

    setTransactions(transactions.map((item) =>
      item.id === id ? { ...item, status: "Returned" } : item
    ));

    setBooks(books.map((book) =>
      book.id === transaction.bookId
        ? { ...book, status: "Available" }
        : book
    ));
  }

  const menuItems = ["Dashboard", "Books", "Members", "Borrowing", "Reports"];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">📚 BookVault</h2>
        <p className="sidebar-label">MAIN MENU</p>

        {menuItems.map((item) => (
          <button
            key={item}
            className={activePage === item ? "menu-item active" : "menu-item"}
            onClick={() => {
              setActivePage(item);
              setSearch("");
            }}
          >
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p>Library Management System</p>
          <small>Version 1.0</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Welcome to your library management dashboard.</p>
          </div>

          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Admin</option>
            <option>Student</option>
          </select>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <h1>Library Dashboard</h1>
              <p>Manage your books and library activities in one place.</p>
            </section>

            <section className="stats">
              <div className="stat-card">
                <p>Total Books</p>
                <h2>{books.length}</h2>
              </div>
              <div className="stat-card">
                <p>Available Books</p>
                <h2>{books.filter((b) => b.status === "Available").length}</h2>
              </div>
              <div className="stat-card">
                <p>Borrowed Books</p>
                <h2>{books.filter((b) => b.status === "Borrowed").length}</h2>
              </div>
              <div className="stat-card">
                <p>Members</p>
                <h2>{members.length}</h2>
              </div>
            </section>
          </>
        )}

        {activePage === "Books" && (
          <section className="books-section">
            <div className="section-heading">
              <h2>Book Inventory</h2>
              <span>{books.length} books</span>
            </div>

            {role === "Admin" && (
              <div className="book-form">
                <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Enter book title" />
                <input value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} placeholder="Enter author" />
                <button onClick={addBook}>+ Add Book</button>
              </div>
            )}

            <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search books or authors..." />

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Status</th>
                    {role === "Admin" && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((book) => (
                    <tr key={book.id}>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.category}</td>
                      <td><span className="status">{book.status}</span></td>
                      {role === "Admin" && (
                        <td><button className="delete-button" onClick={() => deleteBook(book.id)}>Delete</button></td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredBooks.length === 0 && <p>No books found.</p>}
            </div>
          </section>
        )}

        {activePage === "Members" && (
          <section className="books-section">
            <div className="section-heading">
              <h2>Member Management</h2>
              <span>{members.length} members</span>
            </div>

            {role === "Admin" && (
              <div className="book-form">
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Member name" />
                <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Email address" />
                <input value={newCourse} onChange={(e) => setNewCourse(e.target.value)} placeholder="Course (e.g. BSIT)" />
                <button onClick={addMember}>+ Add Member</button>
              </div>
            )}

            <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members..." />

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Member Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    {role === "Admin" && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member.id}>
                      <td>{member.name}</td>
                      <td>{member.email}</td>
                      <td>{member.course}</td>
                      {role === "Admin" && (
                        <td>
                          <button className="menu-item active" onClick={() => editMember(member)}>Edit</button>
                          <button className="delete-button" onClick={() => deleteMember(member.id)}>Delete</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredMembers.length === 0 && <p>No members found.</p>}
            </div>
          </section>
        )}

        {activePage === "Borrowing" && (
          <section className="books-section">
            <div className="section-heading">
              <h2>Borrowing Management</h2>
              <span>{transactions.length} records</span>
            </div>

            <h3>New Borrow Request</h3>

            <div className="book-form">
              <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)}>
                <option value="">Select Member</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>

              <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)}>
                <option value="">Select Available Book</option>
                {books.filter((book) => book.status === "Available").map((book) => (
                  <option key={book.id} value={book.id}>{book.title}</option>
                ))}
              </select>

              <button onClick={borrowBook}>Submit Request</button>
            </div>

            <h3>Borrowing Records</h3>

            <input
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search borrowing records..."
            />

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Date</th>
                    <th>Status</th>
                    {role === "Admin" && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.member}</td>
                      <td>{item.book}</td>
                      <td>{item.date}</td>
                      <td><span className="status">{item.status}</span></td>
                      {role === "Admin" && (
                        <td>
                          {item.status === "Pending" && (
                            <button className="menu-item active" onClick={() => approveBorrow(item.id)}>Approve</button>
                          )}
                          {item.status === "Approved" && (
                            <button className="delete-button" onClick={() => returnBook(item.id)}>Return Book</button>
                          )}
                          {item.status === "Returned" && <span>Completed</span>}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredTransactions.length === 0 && <p>No borrowing records found.</p>}
            </div>
          </section>
        )}

        {activePage === "Reports" && (
          <section className="books-section">
            <h2>Library Reports</h2>
            <section className="stats">
              <div className="stat-card"><p>Total Books</p><h2>{books.length}</h2></div>
              <div className="stat-card"><p>Total Members</p><h2>{members.length}</h2></div>
              <div className="stat-card"><p>Borrowing Records</p><h2>{transactions.length}</h2></div>
              <div className="stat-card"><p>Returned Books</p><h2>{transactions.filter((t) => t.status === "Returned").length}</h2></div>
            </section>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
