const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function api(path, options = {}) {
  const user = JSON.parse(localStorage.getItem("aarudhra_user") || "null");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (user?.token) headers.Authorization = `Bearer ${user.token}`;

  let body = options.body;
  if (body && typeof body === "object" && !(body instanceof FormData)) {
    body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
    body
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
