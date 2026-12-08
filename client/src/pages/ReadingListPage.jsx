import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";
import { booksApi, borrowRequestsApi } from "../api/client.js";

export default function ReadingListPage() {
  const { readingList, addBook, removeBook, clearReadingList } =
    useReadingList();

  const [form, setForm] = useState({ title: "", author: "" });
  const [catalogue, setCatalogue] = useState([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState("");
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [borrowingId, setBorrowingId] = useState("");

  useEffect(() => {
    let active = true;
    booksApi.list({ limit: 100 })
      .then((result) => {
        if (active) setCatalogue(Array.isArray(result?.data) ? result.data : []);
      })
      .catch((requestError) => {
        if (active) setCatalogueError(requestError.message);
      })
      .finally(() => {
        if (active) setCatalogueLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredCatalogue = useMemo(() => {
    const term = catalogueSearch.trim().toLowerCase();
    if (!term) return catalogue;
    return catalogue.filter((book) =>
      `${book.title} ${book.author}`.toLowerCase().includes(term)
    );
  }, [catalogue, catalogueSearch]);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.author.trim()) {
      setError("Enter both the book title and author.");
      return;
    }

    const duplicate = readingList.some(
      (book) => book.title?.trim().toLowerCase() === form.title.trim().toLowerCase()
    );
    if (duplicate) {
      setError("This book is already in your reading list.");
      return;
    }

    addBook({
      id: crypto.randomUUID(),
      title: form.title.trim(),
      author: form.author.trim(),
      source: "personal",
    });
    setForm({ title: "", author: "" });
    setSuccess("Book added to your personal reading list. Personal entries cannot be borrowed.");
  }

  function addCatalogueBook(book) {
    const exists = readingList.some(
      (entry) => entry.catalogueBookId === book.id
    );
    if (exists) {
      setSuccess("That catalogue book is already in your reading list.");
      return;
    }
    addBook({
      id: book.id,
      catalogueBookId: book.id,
      source: "catalogue",
      title: book.title,
      author: book.author,
    });
    setSuccess("Catalogue book added. It is now eligible for a borrowing request.");
    setError("");
  }

  async function requestBorrow(book) {
    if (!book.catalogueBookId) {
      setError("This is a personal reading-list entry, not a database catalogue book. Select a real catalogue book below to borrow it.");
      return;
    }
    setError("");
    setSuccess("");
    setBorrowingId(book.catalogueBookId);
    try {
      await borrowRequestsApi.create(book.catalogueBookId);
      setSuccess(`Borrowing request submitted for "${book.title}". Its initial status is pending librarian review.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBorrowingId("");
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading compact-heading">
        <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
        <h1>Reading <em>list.</em></h1>
        <p>Keep personal ideas alongside real catalogue books you can request to borrow.</p>
      </section>

      <section className="panel booking-panel">
        <div className="panel-heading">
          <span className="step-number">01</span>
          <div>
            <h2>Add a personal book</h2>
            <p className="muted">Personal entries are saved locally and are not borrowable.</p>
          </div>
        </div>
        {error && <div className="notice error" role="alert">{error}</div>}
        {success && <div className="notice success" role="status">{success}</div>}
        <form className="form-stack" onSubmit={submit} noValidate>
          <label>Book title
            <input name="title" value={form.title} onChange={update} placeholder="Enter book title" maxLength={255} required />
          </label>
          <label>Author
            <input name="author" value={form.author} onChange={update} placeholder="Enter author's name" maxLength={255} required />
          </label>
          <button type="submit" className="button button-dark button-wide">Add personal entry</button>
        </form>
      </section>

      <section className="panel booking-panel" style={{ marginTop: "28px" }}>
        <div className="panel-heading">
          <span className="step-number">02</span>
          <div>
            <h2>Choose from the library catalogue</h2>
            <p className="muted">Only records returned by the database catalogue can be borrowed.</p>
          </div>
        </div>
        <label>Search catalogue
          <input value={catalogueSearch} onChange={(event) => setCatalogueSearch(event.target.value)} placeholder="Search title or author" />
        </label>
        {catalogueLoading && <p className="muted">Loading catalogue…</p>}
        {catalogueError && <div className="notice error" role="alert">{catalogueError}</div>}
        {!catalogueLoading && !catalogueError && filteredCatalogue.length === 0 && (
          <p className="muted">No catalogue books match that search.</p>
        )}
        <div className="reading-items">
          {filteredCatalogue.map((book) => (
            <article className="reading-item" key={book.id}>
              <div className="book-placeholder">BOOK</div>
              <div className="reading-info">
                <h2>{book.title}</h2>
                <p>{book.author}</p>
              </div>
              <button
                type="button"
                className="button button-quiet button-small"
                onClick={() => addCatalogueBook(book)}
                disabled={readingList.some((entry) => entry.catalogueBookId === book.id)}
              >
                {readingList.some((entry) => entry.catalogueBookId === book.id) ? "Added" : "Add"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "32px" }}>
        {readingList.length === 0 ? (
          <div className="empty-state">
            <span className="empty-mark">S.</span>
            <h2>A good story is waiting.</h2>
            <p>Your reading list is empty for now. Add a personal entry or choose a catalogue book above.</p>
            <Link className="button button-dark" to="/">Return home</Link>
          </div>
        ) : (
          <section className="list-panel">
            <div className="list-toolbar">
              <span>{readingList.length} {readingList.length === 1 ? "book" : "books"}</span>
              <button className="text-button" onClick={clearReadingList}>Clear list</button>
            </div>
            <div className="reading-items">
              {readingList.map((book) => (
                <article className="reading-item" key={book.id}>
                  <div className="book-placeholder">BOOK</div>
                  <div className="reading-info">
                    <h2>{book.title}</h2>
                    <p>{book.author}</p>
                    <span className="genre-tag">
                      {book.catalogueBookId ? "DATABASE CATALOGUE BOOK" : "PERSONAL ENTRY · NOT BORROWABLE"}
                    </span>
                  </div>
                  {book.catalogueBookId && (
                    <button
                      type="button"
                      className="button button-dark button-small"
                      onClick={() => requestBorrow(book)}
                      disabled={borrowingId === book.catalogueBookId}
                    >
                      {borrowingId === book.catalogueBookId ? "Sending…" : "Request borrow"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="button button-quiet button-small"
                    onClick={() => removeBook(book.id)}
                    aria-label={`Remove ${book.title} from reading list`}
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
