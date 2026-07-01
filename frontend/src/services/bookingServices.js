import { apiRequest } from "./config";

// Create a new booking
export const createBooking = (bookingData) =>
  apiRequest("/bookings", {
    method: "POST",
    body: JSON.stringify(bookingData),
  });

// Get all bookings of logged-in user
export const getUserBookings = () => apiRequest("/bookings");

// Get single booking by ID
export const getBookingById = (id) => apiRequest(`/bookings/${id}`);

// Cancel a booking
export const cancelBooking = (id) =>
  apiRequest(`/bookings/${id}/cancel`, { method: "PUT" });

// Confirm payment for a booking
export const confirmPayment = (id, paymentData) =>
  apiRequest(`/bookings/${id}/payment`, {
    method: "POST",
    body: JSON.stringify(paymentData),
  });