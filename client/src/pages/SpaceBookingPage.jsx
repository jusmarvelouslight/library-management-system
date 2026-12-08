
import { useState } from "react";
import { LIBRARY_SPACES } from "../config/spaces.js";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: "",
    date: "",
    startTime: "",
    endTime: "",
  });

  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedSpace = LIBRARY_SPACES.find(
    (space) => space.id === form.spaceId
  );

  function update(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

    setPreview(null);
    setError("");
  }

  function submit(event) {
    event.preventDefault();

    setError("");

    if (
      !form.spaceId ||
      !form.date ||
      !form.startTime ||
      !form.endTime
    ) {
      setError(
        "Choose a space, date, start time and end time."
      );
      return;
    }

    if (form.date < localDateString()) {
      setError(
        "Please choose today or a future date."
      );
      return;
    }

    if (form.endTime <= form.startTime) {
      setError(
        "The end time must be later than the start time."
      );
      return;
    }

    setSubmitting(true);

    // Frontend-only preview.
    // No booking request is created or persisted.

    setPreview({
      ...form,
      space: selectedSpace,
    });

    setSubmitting(false);
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <p className="eyebrow">
          MAKE A LITTLE SPACE
        </p>

        <h1>
          Your study spot,
          <br />
          <em>your time.</em>
        </h1>

        <p>
          Choose a library space and a time that works
          for you.
        </p>
      </section>

      <div className="booking-grid">
        <section className="panel booking-panel">
          <div className="panel-heading">
            <span className="step-number">01</span>

            <div>
              <h2>Plan your visit</h2>

              <p className="muted">
                All fields are required.
              </p>
            </div>
          </div>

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
              Library space

              <select
                name="spaceId"
                value={form.spaceId}
                onChange={update}
                required
              >
                <option value="">
                  Select a space
                </option>

                {LIBRARY_SPACES.map((space) => (
                  <option
                    key={space.id}
                    value={space.id}
                  >
                    {space.name} — {space.detail}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Booking date

              <input
                name="date"
                type="date"
                min={localDateString()}
                value={form.date}
                onChange={update}
                required
              />
            </label>

            <div className="field-row">
              <label>
                Start time

                <input
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={update}
                  required
                />
              </label>

              <label>
                End time

                <input
                  name="endTime"
                  type="time"
                  min={form.startTime || undefined}
                  value={form.endTime}
                  onChange={update}
                  required
                />
              </label>
            </div>

            <button
              className="button button-dark button-wide"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Preparing preview…"
                : "Preview booking details"}
            </button>
          </form>
        </section>

        <aside className="booking-note">
          <span className="note-icon">✳</span>

          <h3>A note before you book</h3>

          <p>
            This page currently prepares a local preview
            only. It does not check live availability
            or reserve a space.
          </p>

          <p>
            Actual reservations will be enabled after
            the library-space booking backend is
            implemented.
          </p>

          {preview && (
            <div
              className="preview-card"
              aria-live="polite"
            >
              <p className="eyebrow">
                LOCAL CONFIRMATION PREVIEW
              </p>

              <h3>{preview.space.name}</h3>

              <dl>
                <div>
                  <dt>Date</dt>

                  <dd>
                    {new Date(
                      `${preview.date}T12:00:00`
                    ).toLocaleDateString(undefined, {
                      dateStyle: "long",
                    })}
                  </dd>
                </div>

                <div>
                  <dt>Time</dt>

                  <dd>
                    {preview.startTime} – {preview.endTime}
                  </dd>
                </div>
              </dl>

              <p className="preview-disclaimer">
                Preview only — no reservation has been saved.
              </p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
