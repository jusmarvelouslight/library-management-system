
import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { authApi } from "../api/client.js";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

    if (
      Object.values(form).some(
        (value) => !value.trim()
      )
    ) {
      setError(
        "Complete every field before creating your account."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Your password must contain at least 8 characters."
      );
      return;
    }

    if (form.password.length > 72) {
      setError(
        "Your password must not exceed 72 characters."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await authApi.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/login", {
        replace: true,
        state: { registered: true },
      });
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
          A LIBRARY THAT GOES WITH YOU
        </p>

        <h1>
          Find your
          <br />
          <em>kind of quiet.</em>
        </h1>

        <p className="aside-copy">
          Create your account and make the library part
          of your everyday.
        </p>

        <div className="aside-stamp">
          TURN
          <br />
          THE PAGE.
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">GET STARTED</p>

          <h2>Create your account</h2>

          <p className="muted">
            It only takes a moment.
          </p>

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
              Full name

              <input
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={update}
                maxLength={100}
                required
              />
            </label>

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
                autoComplete="new-password"
                value={form.password}
                onChange={update}
                minLength={8}
                maxLength={72}
                required
              />

              <small>At least 8 characters.</small>
            </label>

            <label>
              Confirm password

              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={update}
                required
              />
            </label>

            <button
              className="button button-dark button-wide"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating account…"
                : "Create account"}
            </button>
          </form>

          <p className="form-foot">
            Already a member?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
