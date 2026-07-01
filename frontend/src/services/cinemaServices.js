import { apiRequest } from "./config";

// Get all cinemas
export const getAllCinemas = () => apiRequest("/cinemas");

// Get cinema by ID
export const getCinemaById = (id) => apiRequest(`/cinemas/${id}`);

// Get showtimes for a movie (optionally filter by date/city)
export const getShowtimesForMovie = (id, params) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/movies/${id}/shows?${query}`);
};
// Get showtime by ID (includes seats)
export const getShowtimeById = (showtimeId) => apiRequest(`/showtimes/${showtimeId}`);

// Get available seats for a showtime
export const getAvailableSeats = (showtimeId) => apiRequest(`/bookings/shows/${showtimeId}/seats`);