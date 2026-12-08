const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

async function request(path, options = {}) {
  let response;
  const token = localStorage.getItem("access_token");

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the library server. Check your connection and try again."
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(payload?.message)
      ? payload.message.join(" ")
      : payload?.message ||
        payload?.error ||
        "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return payload;
}

export const authApi = {
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (details) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    }),
};

export const usersApi = {
  profile: () => request("/users/profile"),
};

export const booksApi = {
  list: (params = {}) => {
    const query = new URLSearchParams({
      page: String(params.page ?? 1),
      limit: String(params.limit ?? 100),
      ...(params.search ? { search: params.search } : {}),
    });
    return request(`/books?${query.toString()}`);
  },
};

export const borrowRequestsApi = {
  create: (bookId) =>
    request("/borrow-requests", {
      method: "POST",
      body: JSON.stringify({ bookId }),
    }),
};

export const spacesApi = {
  list: () => request("/spaces"),
};

export const bookingsApi = {
  create: (booking) =>
    request("/bookings", {
      method: "POST",
      body: JSON.stringify(booking),
    }),
};

export { API_BASE_URL };
