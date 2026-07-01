import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getMovieById } from "../services/movieServices";
import { getShowtimesForMovie } from "../services/cinemaServices";
import SeatCountModal from "../components/SeatCountModal";
import CinemaInfoModal from "../components/CinemaInfoModal";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import "./MovieDetailPage.css";

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showtimesLoading, setShowtimesLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [selectedCinema, setSelectedCinema] = useState(null);

  // Generate next 7 dates
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await getMovieById(id);
         console.log("Movie API response:", res);
        setMovie(res.movie || res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  useEffect(() => {
    const fetchShowtimes = async () => {
      setShowtimesLoading(true);
      try {
        const res = await getShowtimesForMovie(id, { date: selectedDate });
        if (res.cinemas) {
          setShowtimes(res.cinemas);
        } else {
          setShowtimes(res.showtimes || res || []);
        }
      } catch (err) {
        console.error(err);
        setShowtimes([]);
      } finally {
        setShowtimesLoading(false);
      }
    };
    if (id) fetchShowtimes();
  }, [id, selectedDate]);

  // Group showtimes by cinema
  const safeShowtimes = Array.isArray(showtimes) ? showtimes : [];

  let showtimesByCinema = {};
  if (safeShowtimes.length > 0 && safeShowtimes[0].shows) {
    safeShowtimes.forEach(cinema => {
      showtimesByCinema[cinema.id] = {
        cinema: cinema,
        times: cinema.shows.map(show => ({
          ...show,
          id: show.showId,
          startTime: show.time,
          availableSeats: show.availableSeats !== undefined ? show.availableSeats : 100
        }))
      };
    });
  } else {
    showtimesByCinema = safeShowtimes.reduce((acc, st) => {
      const cinemaId = st.cinema?.id || st.cinemaId;
      if (!cinemaId) return acc;

      if (!acc[cinemaId]) acc[cinemaId] = { cinema: st.cinema, times: [] };
      acc[cinemaId].times.push(st);
      return acc;
    }, {});
  }
  const handleSelectShowtime = (showtime) => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: `/movies/${id}` } });
      return;
    }
    setSelectedShowtime(showtime);
    setShowSeatModal(true);
  };

  const handleSeatCountConfirm = (count) => {
    setShowSeatModal(false);
    navigate(`/seat-selection/${selectedShowtime.id}`, {
      state: { movie, showtime: selectedShowtime, seatCount: count },
    });
  };

  if (loading) {
    return (
      <div className="movie-detail-loading">
        <div className="detail-skeleton-bg shimmer"></div>
        <div className="detail-skeleton-content">
          <div className="shimmer" style={{ width: 160, height: 240, borderRadius: 8 }}></div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            {[300, 200, 250].map((w, i) => (
              <div key={i} className="shimmer" style={{ width: w, height: 20, borderRadius: 4 }}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!movie) return (
    <div className="movie-not-found">
      <span>🎬</span>
      <p>Movie not found</p>
      <button onClick={() => navigate("/movies")}>Back to Movies</button>
    </div>
  );

  const genres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];

  return (
    <div className="movie-detail-page">
      {/* Hero backdrop */}
      <div
        className="movie-hero"
        style={{
          backgroundImage: movie.backdrop
            ? `url(${movie.backdrop})`
            : `linear-gradient(135deg, #0f0c29, #302b63)`,
        }}
      >
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <img
            src={movie.poster_url || movie.poster || "https://placehold.co/400x600/141418/FFF?text=Poster+Not+Found"}
            alt={movie.title}
            className="hero-poster"
            onError={(e) => { 
              const ph = "https://placehold.co/400x600/141418/FFF?text=Poster+Not+Found";
              if (e.target.src !== ph) {
                e.target.src = ph; 
                e.target.onerror = null;
              }
            }}
          />
          <div className="hero-info">
            <h1 className="hero-title">{movie.title}</h1>
            <div className="hero-meta">
              {movie.rating && (
                <span className="meta-badge rating-badge">{movie.rating}</span>
              )}
              {movie.duration && (
                <span className="meta-badge">{movie.duration} min</span>
              )}
              {movie.language && (
                <span className="meta-badge">{movie.language}</span>
              )}
              <span className={`meta-badge status-badge ${movie.status}`}>
                {movie.status === "NOW_SHOWING" ? "Now Showing" : "Upcoming"}
              </span>
            </div>
            <div className="hero-genres">
              {genres.map((g) => g && (
                <span key={g} className="genre-pill">{g}</span>
              ))}
            </div>
            {movie.releaseDate && (
              <p className="hero-release">
                Release: {format(new Date(movie.releaseDate), "MMMM d, yyyy")}
              </p>
            )}
            <p className="hero-desc">{movie.description || movie.synopsis}</p>
            {movie.director && (
              <p className="hero-crew">
                <span className="crew-label">Director:</span> {movie.director}
              </p>
            )}
            {movie.cast && movie.cast.length > 0 && (
              <p className="hero-crew">
                <span className="crew-label">Cast:</span>{" "}
                {(Array.isArray(movie.cast) ? movie.cast : [movie.cast]).join(", ")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Showtimes section */}
      {movie.status === "NOW_SHOWING" && (
        <div className="showtimes-section">
          <div className="showtimes-inner">
            <h2 className="showtimes-title">Book Tickets</h2>

            {/* Date Picker */}
            <div className="date-picker">
              {dates.map((d) => {
                const val = format(d, "yyyy-MM-dd");
                const isToday = val === format(new Date(), "yyyy-MM-dd");
                return (
                  <button
                    key={val}
                    className={`date-btn ${selectedDate === val ? "active" : ""}`}
                    onClick={() => setSelectedDate(val)}
                  >
                    <span className="date-day">{isToday ? "Today" : format(d, "EEE")}</span>
                    <span className="date-num">{format(d, "d")}</span>
                    <span className="date-mon">{format(d, "MMM")}</span>
                  </button>
                );
              })}
            </div>

            {/* Showtimes by cinema */}
            {showtimesLoading ? (
              <div className="showtimes-loading">Loading showtimes...</div>
            ) : Object.keys(showtimesByCinema).length > 0 ? (
              <div className="cinema-showtimes-list">
                {Object.entries(showtimesByCinema).map(([cinemaId, { cinema, times }]) => (
                  <div key={cinemaId} className="cinema-block">
                    <div className="cinema-header">
                      <div className="cinema-name-wrap">
                        <h3 className="cinema-name">{cinema?.name}</h3>
                        <span className="cinema-city">{cinema?.city}</span>
                      </div>
                      <button
                        className="cinema-info-btn"
                        onClick={() => setSelectedCinema(cinema)}
                      >
                        ℹ Info
                      </button>
                    </div>
                    <div className="showtime-slots">
                      {times.map((st) => (
                        <button
                          key={st.id}
                          className={`showtime-slot ${st.availableSeats === 0 ? "sold-out" : ""}`}
                          onClick={() => st.availableSeats > 0 && handleSelectShowtime(st)}
                          disabled={st.availableSeats === 0}
                        >
                          <span className="slot-time">{st.startTime}</span>
                          {st.availableSeats !== undefined && (
                            <span className={`slot-seats ${st.availableSeats < 10 ? "low" : ""}`}>
                              {st.availableSeats === 0 ? "Sold Out" : `${st.availableSeats} left`}
                            </span>
                          )}
                          {st.price && <span className="slot-price">₹{st.price}</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-showtimes">
                <span>🎭</span>
                <p>No showtimes available for {format(new Date(selectedDate), "MMMM d, yyyy")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {showSeatModal && (
        <SeatCountModal
          onConfirm={handleSeatCountConfirm}
          onClose={() => setShowSeatModal(false)}
          maxSeats={selectedShowtime?.availableSeats || 10}
        />
      )}
      {selectedCinema && (
        <CinemaInfoModal
          cinema={selectedCinema}
          onClose={() => setSelectedCinema(null)}
        />
      )}
    </div>
  );
};

export default MovieDetailPage;