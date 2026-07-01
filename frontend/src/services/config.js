const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default BASE_URL;

export const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const apiRequest = async (url, options = {}) => {
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: authHeaders(),
    ...options,
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    return;
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: "Network error" }));
    throw new Error(err.message || `HTTP ${response.status}`);
  }

  return response.json();
};