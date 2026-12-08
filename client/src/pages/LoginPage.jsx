
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { authApi } from "../api/client.js";

export default function LoginPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  function update(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    setError("");

    if (!form.email.trim() || !form.password) {
      setError(
        "Enter your email and password to continue."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const result = await authApi.login({
        email: form.email.trim(),
        password: form.password,
      });

      if (!result?.access_token) {
        throw new Error(
          "The server did not return an authentication token."
        );
      }

      localStorage.setItem(
        "access_token",
        result.access_token
      );

      window.dispatchEvent(new Event("auth-change"));

      const destination = location.state?.from;

      navigate(
        destination
          ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
          : "/",
        { replace: true }
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-aside">
        <p className="eyebrow">
          YOUR NEXT CHAPTER STARTS HERE
        </p>

        <h1>
          Make room for
          <br />
          <em>good stories.</em>
        </h1>

        <p className="aside-copy">
          A little space to discover, save and spend time
          with the books that move you.
        </p>

        <div className="aside-stamp">
          READ
          <br />
          WELL.
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">WELCOME BACK</p>

          <h2>Sign in to Stacks</h2>

          <p className="muted">
            Pick up right where you left off.
          </p>

          {location.state?.registered && (
            <div className="notice success" role="status">
              Your account is ready. Sign in to continue.
            </div>
          )}

          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}

          <form
            className="form-stack"
            onSubmit={submit}
            noValidate
          >
            <label>
              Email address

              <input
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update}
                required
              />
            </label>

            <label>
              Password

              <input
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={update}
                required
              />
            </label>

            <button
              className="button button-dark button-wide"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="form-foot">
            New around here?{" "}
            <Link to="/register">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
