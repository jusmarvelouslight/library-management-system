
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function Navbar() {
  const { readingList } = useReadingList();

  const [authenticated, setAuthenticated] = useState(
    () => Boolean(localStorage.getItem("access_token"))
  );

  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => {
      setAuthenticated(
        Boolean(localStorage.getItem("access_token"))
      );
    };

    window.addEventListener("storage", sync);
    window.addEventListener("auth-change", sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("auth-change", sync);
    };
  }, []);

  function logout() {
    localStorage.removeItem("access_token");

    window.dispatchEvent(new Event("auth-change"));

    navigate("/");
  }

  const linkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="site-header">
      <nav className="navbar shell" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="Stacks home">
          <span className="brand-mark">S</span>
          <span>
            stacks<span className="brand-period">.</span>
          </span>
        </Link>

        <div className="nav-links">
          <NavLink className={linkClass} to="/">
            Discover
          </NavLink>

          <NavLink className={linkClass} to="/reading-list">
            Reading list
            <span className="count-pill">
              {readingList.length}
            </span>
          </NavLink>

          <NavLink className={linkClass} to="/space-booking">
            Space booking
          </NavLink>
        </div>

        <div className="nav-account">
          {authenticated ? (
            <button
              className="button button-quiet button-small"
              onClick={logout}
            >
              Log out
            </button>
          ) : (
            <>
              <Link className="nav-login" to="/login">
                Log in
              </Link>

              <Link
                className="button button-dark button-small"
                to="/register"
              >
                Join the library
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
