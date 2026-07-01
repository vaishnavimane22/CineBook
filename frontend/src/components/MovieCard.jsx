import { useNavigate } from "react-router-dom";
import "./MovieCard.css";

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();

  const {
    id,
    title,
    poster,
    genre = [],
    rating,
    duration,
    status,
    releaseDate,
  } = movie;

  const genres = typeof genre === "string" 
    ? genre.split(",").map(g => g.trim()).slice(0, 2) 
    : (Array.isArray(genre) ? genre.slice(0, 2) : []);
  
  const isUpcoming = status === "upcoming";
  const placeholder = "https://placehold.co/400x600/141418/FFF?text=Poster+Not+Found";
  const displayPoster = poster || movie.poster_url || placeholder;

  return (
    <div className="movie-card" onClick={() => navigate(`/movies/${movie.id}`)}>
      <div className="movie-poster-wrap">
        <img
          src={displayPoster}
          alt={title}
          className="movie-poster"
          onError={(e) => { 
            if (e.target.src !== placeholder) {
              e.target.src = placeholder; 
              e.target.onerror = null;
            }
          }}
        />
        {isUpcoming && <span className="badge-upcoming">Upcoming</span>}
        {rating && <span className="badge-rating">{rating}</span>}
        <div className="movie-overlay">
          <button className="btn-book">
            {isUpcoming ? "Notify Me" : "Book Tickets"}
          </button>
        </div>
      </div>
      <div className="movie-info">
        <h3 className="movie-title">{title}</h3>
        <div className="movie-meta">
          <div className="movie-genres">
            {genres.map((g) => (
              <span key={g} className="genre-tag">{g}</span>
            ))}
          </div>
          {duration && <span className="movie-duration">{duration} min</span>}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;