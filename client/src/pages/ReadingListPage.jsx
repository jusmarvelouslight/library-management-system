
import { useState } from "react";
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function ReadingListPage() {
  const {
    readingList,
    addBook,
    removeBook,
    clearReadingList,
  } = useReadingList();

  const [form, setForm] = useState({
    title: "",
    author: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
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
      (book) =>
        book.title?.trim().toLowerCase() ===
        form.title.trim().toLowerCase()
    );

    if (duplicate) {
      setError("This book is already in your reading list.");
      return;
    }

    addBook({
      id: crypto.randomUUID(),
      title: form.title.trim(),
      author: form.author.trim(),
    });

    setForm({
      title: "",
      author: "",
    });

    setSuccess("Book added to your reading list.");
  }

  return (
    <main className="page-shell">
      <section className="page-heading compact-heading">
        <p className="eyebrow">
          YOUR PERSONAL COLLECTION
        </p>

        <h1>
          Reading <em>list.</em>
        </h1>

        <p>
          Books you might like to read or borrow in the future.
        </p>
      </section>

      <section className="panel booking-panel">
        <div className="panel-heading">
          <span className="step-number">01</span>

          <div>
            <h2>Add a book</h2>

            <p className="muted">
              Save a book to your personal collection.
            </p>
          </div>
        </div>

        {error && (
          <div className="notice error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="notice success" role="status">
            {success}
          </div>
        )}

        <form
          className="form-stack"
          onSubmit={submit}
          noValidate
        >
          <label>
            Book title

            <input
              name="title"
              value={form.title}
              onChange={update}
              placeholder="Enter book title"
              maxLength={255}
              required
            />
          </label>

          <label>
            Author

            <input
              name="author"
              value={form.author}
              onChange={update}
              placeholder="Enter author's name"
              maxLength={255}
              required
            />
          </label>

          <button
            type="submit"
            className="button button-dark button-wide"
          >
            Add to reading list
          </button>
        </form>
      </section>

      <section style={{ marginTop: "32px" }}>
        {readingList.length === 0 ? (
          <div className="empty-state">
            <span className="empty-mark">S.</span>

            <h2>A good story is waiting.</h2>

            <p>
              Your reading list is empty for now.
              Add a book above to start building
              your personal collection.
            </p>

            <Link
              className="button button-dark"
              to="/"
            >
              Return home
            </Link>
          </div>
        ) : (
          <section className="list-panel">
            <div className="list-toolbar">
              <span>
                {readingList.length}{" "}
                {readingList.length === 1 ? "book" : "books"}
              </span>

              <button
                className="text-button"
                onClick={clearReadingList}
              >
                Clear list
              </button>
            </div>

            <div className="reading-items">
              {readingList.map((book) => (
                <article
                  className="reading-item"
                  key={book.id}
                >
                  <div className="book-placeholder">
                    BOOK
                  </div>

                  <div className="reading-info">
                    <h2>{book.title}</h2>

                    <p>{book.author}</p>
                  </div>

                  <button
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
