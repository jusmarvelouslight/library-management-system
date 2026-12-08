
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main>
      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow">
            A PLACE FOR EVERY PAGE
          </p>

          <h1>
            Find a book.
            <br />
            Find your <em>space.</em>
          </h1>

          <p className="hero-lede">
            Your library, thoughtfully brought together.
            Keep track of the books that catch your eye
            and make time for a better study session.
          </p>

          <div className="hero-actions">
            <Link
              className="button button-dark"
              to="/reading-list"
            >
              Explore your reading list
            </Link>

            <Link
              className="under-link"
              to="/space-booking"
            >
              Plan a study session <span>↗</span>
            </Link>
          </div>
        </div>

        <div
          className="hero-art"
          aria-label="Decorative illustration of books"
        >
          <div className="sun-disc"></div>

          <div className="art-book art-book-one">
            <span>
              THE ART
              <br />
              OF SLOW
              <br />
              READING
            </span>
          </div>

          <div className="art-book art-book-two">
            <span>
              OPEN
              <br />
              WORLDS
            </span>
          </div>

          <div className="art-book art-book-three">
            <span>
              NOTES
              <br />
              TO SELF
            </span>
          </div>

          <div className="art-caption">
            A LITTLE MORE
            <br />
            ROOM TO THINK.
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div className="shell feature-grid">
          <article>
            <span>01 / KEEP</span>

            <h2>Save what speaks to you.</h2>

            <p>
              Your reading list is a personal collection,
              separate from any future borrowing activity.
            </p>
          </article>

          <article>
            <span>02 / FOCUS</span>

            <h2>Make space for focus.</h2>

            <p>
              Preview a study-space request before real
              reservation services become available.
            </p>
          </article>

          <article>
            <span>03 / RETURN</span>

            <h2>Pick up where you left off.</h2>

            <p>
              Sign in to access protected features while
              your guest reading list stays on this device.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
