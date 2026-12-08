import { useEffect, useState } from "react";
import { bookingsApi, spacesApi } from "../api/client.js";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spacesError, setSpacesError] = useState("");
  const [form, setForm] = useState({ spaceId: "", date: "", startTime: "", endTime: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    spacesApi.list()
      .then((result) => { if (active) setSpaces(Array.isArray(result) ? result : []); })
      .catch((requestError) => { if (active) setSpacesError(requestError.message); })
      .finally(() => { if (active) setSpacesLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedSpace = spaces.find((space) => space.id === form.spaceId);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setSuccess("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError("Choose a space, date, start time and end time.");
      return;
    }
    if (form.date < localDateString()) {
      setError("Please choose today or a future date.");
      return;
    }
    if (form.endTime <= form.startTime) {
      setError("The end time must be later than the start time.");
      return;
    }

    const startAt = new Date(`${form.date}T${form.startTime}:00`);
    const endAt = new Date(`${form.date}T${form.endTime}:00`);
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      setError("Enter a valid booking date and time.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        spaceId: form.spaceId,
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
      });
      setSuccess(`Booking request submitted for ${selectedSpace?.name ?? "the selected space"}. Reference: ${booking.id}. Status: ${booking.status}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <p className="eyebrow">MAKE A LITTLE SPACE</p>
        <h1>Your study spot,<br /><em>your time.</em></h1>
        <p>Choose an active library space and submit a real booking request.</p>
      </section>

      <div className="booking-grid">
        <section className="panel booking-panel">
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div>
              <h2>Plan your visit</h2>
              <p className="muted">Your request will be checked against existing reservations on the server.</p>
            </div>
          </div>
          {error && <div className="notice error" role="alert">{error}</div>}
          {success && <div className="notice success" role="status">{success}</div>}
          {spacesError && <div className="notice error" role="alert">{spacesError}</div>}
          <form className="form-stack" onSubmit={submit} noValidate>
            <label>Library space
              <select name="spaceId" value={form.spaceId} onChange={update} required disabled={spacesLoading}>
                <option value="">{spacesLoading ? "Loading spaces…" : "Select a space"}</option>
                {spaces.map((space) => (
                  <option key={space.id} value={space.id}>
                    {space.name} — {space.description} · Capacity {space.capacity}
                  </option>
                ))}
              </select>
            </label>
            {selectedSpace && <p className="muted">Selected capacity: {selectedSpace.capacity} {selectedSpace.capacity === 1 ? "person" : "people"}.</p>}
            <label>Booking date
              <input name="date" type="date" min={localDateString()} value={form.date} onChange={update} required />
            </label>
            <div className="field-row">
              <label>Start time
                <input name="startTime" type="time" value={form.startTime} onChange={update} required />
              </label>
              <label>End time
                <input name="endTime" type="time" min={form.startTime || undefined} value={form.endTime} onChange={update} required />
              </label>
            </div>
            <button className="button button-dark button-wide" type="submit" disabled={submitting || spacesLoading || spaces.length === 0}>
              {submitting ? "Submitting request…" : "Submit booking request"}
            </button>
          </form>
        </section>

        <aside className="booking-note">
          <span className="note-icon">✳</span>
          <h3>How booking works</h3>
          <p>Your request is saved in the library database with a pending status.</p>
          <p>The server checks that the space is active, the date is valid and the requested time does not overlap an existing pending or confirmed booking.</p>
          <p>Cancelled and rejected bookings do not block availability. Adjacent bookings are allowed.</p>
        </aside>
      </div>
    </main>
  );
}
