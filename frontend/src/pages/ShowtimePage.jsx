import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getShowtimesForMovie } from "../services/cinemaServices";
import { getMovieById } from "../services/movieServices";
import SeatCountModal from "../components/SeatCountModal";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import "./ShowtimePage.css";

const ShowtimePage = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [movieRes, stRes] = await Promise.all([
          getMovieById(movieId),
          getShowtimesForMovie(movieId, { date: selectedDate }),
        ]);
        console.log("Showtime API response:", stRes);
        setMovie(movieRes.movie || movieRes);
        setShowtimes(stRes.data?.showtimes || stRes.showtimes || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [movieId, selectedDate]);

  const grouped = showtimes.reduce((acc, st) => {
    const cid = st.cinema?._id;
    if (!acc[cid]) acc[cid] = { cinema: st.cinema, times: [] };
    acc[cid].times.push(st);
    return acc;
  }, {});

  const handleSelectTime = (st) => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: `/showtimes/${movieId}` } });
      return;
    }
    setSelectedShowtime(st);
    setShowModal(true);
  };

  const handleSeatConfirm = (count) => {
    setShowModal(false);
    navigate(`/seat-selection/${selectedShowtime._id}`, {
      state: { movie, showtime: selectedShowtime, seatCount: count },
    });
  };

  return (
    <div className="showtime-page">
      <div className="showtime-inner">
        {movie && (
          <div className="showtime-hero">
            <img
              src={movie.poster_url || movie.poster || "https://placehold.co/400x600/141418/FFF?text=Poster+Not+Found"}
              alt={movie.title}
              className="showtime-poster"
              onError={(e) => { 
                const ph = "https://placehold.co/400x600/141418/FFF?text=Poster+Not+Found";
                if (e.target.src !== ph) {
                  e.target.src = ph; 
                  e.target.onerror = null;
                }
              }}
            />
            <div className="showtime-movie-info">
              <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
              <h1 className="showtime-title">{movie.title}</h1>
              <div className="showtime-meta">
                {movie.duration && <span>{movie.duration} min</span>}
                {movie.language && <span>{movie.language}</span>}
                {Array.isArray(movie.genre) ? movie.genre.slice(0, 2).map((g) => (
                  <span key={g}>{g}</span>
                )) : <span>{movie.genre}</span>}
              </div>
            </div>
          </div>
        )}

        <h2 className="book-title">Select Date & Time</h2>

        {/* Date tabs */}
        <div className="date-tabs">
          {dates.map((d) => {
            const val = format(d, "yyyy-MM-dd");
            const isToday = val === format(new Date(), "yyyy-MM-dd");
            return (
              <button
                key={val}
                className={`date-tab ${selectedDate === val ? "active" : ""}`}
                onClick={() => setSelectedDate(val)}
              >
                <span>{isToday ? "Today" : format(d, "EEE")}</span>
                <span className="tab-date-num">{format(d, "d MMM")}</span>
              </button>
            );
          })}
        </div>

        {/* Cinema list */}
        {loading ? (
          <div className="st-loading">Loading showtimes...</div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="st-empty">
            <span>🎭</span>
            <p>No showtimes for this date</p>
          </div>
        ) : (
          <div className="cinema-list">
            {Object.entries(grouped).map(([cid, { cinema, times }]) => (
              <div key={cid} className="cinema-entry">
                <div className="cinema-entry-header">
                  <h3>{cinema?.name}</h3>
                  <span>{cinema?.city}</span>
                </div>
                <div className="time-slots">
                  {times.map((st) => (
                    <button
                      key={st._id}
                      className={`time-slot ${!st.availableSeats ? "full" : ""}`}
                      onClick={() => st.availableSeats > 0 && handleSelectTime(st)}
                      disabled={!st.availableSeats}
                    >
                      <span className="slot-t">{st.startTime}</span>
                      {st.price && <span className="slot-p">₹{st.price}</span>}
                      {st.availableSeats !== undefined && (
                        <span className={`slot-av ${st.availableSeats < 10 ? "low" : ""}`}>
                          {st.availableSeats === 0 ? "Full" : `${st.availableSeats} seats`}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <SeatCountModal
            onConfirm={handleSeatConfirm}
            onClose={() => setShowModal(false)}
            maxSeats={selectedShowtime?.availableSeats || 10}
          />
        )}
      </div>
    </div>
  );
};

export default ShowtimePage;