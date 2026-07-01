import { apiRequest } from "./config";

// Register new user
export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

// Login
export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

// Get logged-in user profile
export const getUserProfile = () => apiRequest("/users/profile");

// Update user profile
export const updateUserProfile = (data) =>
  apiRequest("/users/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Change password
export const changePassword = (data) =>
  apiRequest("/users/change-password", {
    method: "PUT",
    body: JSON.stringify(data),
  });