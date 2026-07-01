import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Carousel from "../components/Carousel";
import MovieCard from "../components/MovieCard";
import { getAllMovies, getUpcomingMovies } from "../services/movieServices";
import "./HomePage.css";

const HomePage = () => {
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const [nowRes, upRes] = await Promise.all([
          getAllMovies({ status: "now_showing", limit: 8 }),
          getUpcomingMovies(),
        ]);
        setNowShowing(nowRes.movies || nowRes || []);
        setUpcoming(upRes.movies || upRes || []);
      } catch (err) {
        console.error("Failed to fetch movies:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Carousel */}
      <Carousel />

      {/* Now Showing */}
      <section className="movies-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Now Showing</h2>
            <p className="section-sub">Book your tickets for movies in theatres now</p>
          </div>
          <button className="see-all-btn" onClick={() => navigate("/movies?status=now_showing")}>
            See All →
          </button>
        </div>

        {loading ? (
          <div className="movies-grid">
            {Array(4).fill(0).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        ) : nowShowing.length > 0 ? (
          <div className="movies-grid">
            {nowShowing.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <EmptyState message="No movies currently showing" />
        )}
      </section>

      {/* Upcoming */}
      <section className="movies-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Coming Soon</h2>
            <p className="section-sub">Upcoming releases to look forward to</p>
          </div>
          <button className="see-all-btn" onClick={() => navigate("/movies?status=upcoming")}>
            See All →
          </button>
        </div>

        {loading ? (
          <div className="movies-grid">
            {Array(4).fill(0).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        ) : upcoming.length > 0 ? (
          <div className="movies-grid">
            {upcoming.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <EmptyState message="No upcoming movies" />
        )}
      </section>

      {/* Features strip */}
      <section className="features-strip">
        <div className="features-inner">
          {[
            { icon: "🎬", title: "1000+ Movies", desc: "Across all genres" },
            { icon: "🏟️", title: "500+ Cinemas", desc: "Pan India coverage" },
            { icon: "💺", title: "Choose Your Seat", desc: "Interactive seat map" },
            { icon: "⚡", title: "Instant Booking", desc: "Confirmed in seconds" },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const MovieCardSkeleton = () => (
  <div className="movie-card-skeleton">
    <div className="skeleton-poster shimmer"></div>
    <div className="skeleton-info">
      <div className="skeleton-line shimmer" style={{ width: "80%" }}></div>
      <div className="skeleton-line shimmer" style={{ width: "50%" }}></div>
    </div>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="empty-state">
    <span>🎭</span>
    <p>{message}</p>
  </div>
);

export default HomePage;