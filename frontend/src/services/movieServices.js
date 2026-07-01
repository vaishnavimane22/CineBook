import { apiRequest } from "./config";

// Get all movies (with optional filters)
export const getAllMovies = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/movies${query ? `?${query}` : ""}`);
};

// Get single movie by ID
export const getMovieById = (id) => apiRequest(`/movies/${id}`);

// Get now showing movies
export const getNowShowingMovies = () => apiRequest("/movies?status=now_showing");

// Get upcoming movies
export const getUpcomingMovies = () => apiRequest("/movies/upcoming");

// Search movies
export const searchMovies = (query) => apiRequest(`/movies/search?q=${encodeURIComponent(query)}`);

// Get movies by genre
export const getMoviesByGenre = (genre) => apiRequest(`/movies?genre=${genre}`);