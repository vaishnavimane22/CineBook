import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import FilterPanel from "../components/FilterPanel";
import { getAllMovies } from "../services/movieServices";
import "./MoviesPage.css";

const DEFAULT_FILTERS = { status: "all", genre: "", language: "", sort: "" };

const MoviesPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [totalCount, setTotalCount] = useState(0);
    const [showFilter, setShowFilter] = useState(false);

    const [filters, setFilters] = useState({
        status: searchParams.get("status") || "all",
        genre: searchParams.get("genre") || "",
        language: searchParams.get("language") || "",
        sort: searchParams.get("sort") || "",
    });

    const searchQuery = searchParams.get("search") || "";

    const fetchMovies = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = {};
            if (filters.status && filters.status !== "all") params.status = filters.status;
            if (filters.genre) params.genre = filters.genre;
            if (filters.language) params.language = filters.language;
            if (filters.sort) params.sort = filters.sort;
            if (searchQuery) params.search = searchQuery;

            const res = await getAllMovies(params);
            const list = res.movies || res || [];
            setMovies(list);
            setTotalCount(res.total || list.length);
        } catch (err) {
            setError(err.message || "Failed to load movies");
        } finally {
            setLoading(false);
        }
    }, [filters, searchQuery]);

    useEffect(() => { fetchMovies(); }, [fetchMovies]);

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        const params = {};
        if (newFilters.status !== "all") params.status = newFilters.status;
        if (newFilters.genre) params.genre = newFilters.genre;
        if (newFilters.language) params.language = newFilters.language;
        if (newFilters.sort) params.sort = newFilters.sort;
        setSearchParams(params);
    };

    const handleReset = () => {
        setFilters(DEFAULT_FILTERS);
        setSearchParams({});
    };

    return (
        <div className="movies-page">
            <div className="movies-page-inner">
                {/* Page Header */}
                <div className="movies-page-header">
                    <div>
                        <h1 className="movies-page-title">
                            {searchQuery ? `Results for "${searchQuery}"` : "All Movies"}
                        </h1>
                        {!loading && (
                            <p className="movies-count">{totalCount} movie{totalCount !== 1 ? "s" : ""} found</p>
                        )}
                    </div>
                    <button className="mobile-filter-btn" onClick={() => setShowFilter(!showFilter)}>
                        🎛 Filters
                    </button>
                </div>

                <div className="movies-layout">
                    {/* Sidebar */}
                    <aside className={`filter-sidebar ${showFilter ? "open" : ""}`}>
                        <FilterPanel
                            filters={filters}
                            onChange={handleFilterChange}
                            onReset={handleReset}
                        />
                    </aside>

                    {/* Grid */}
                    <main className="movies-main">
                        {loading ? (
                            <div className="movies-grid">
                                {Array(8).fill(0).map((_, i) => (
                                    <div key={i} className="movie-card-skeleton">
                                        <div className="skeleton-poster shimmer"></div>
                                        <div className="skeleton-info">
                                            <div className="skeleton-line shimmer" style={{ width: "80%" }}></div>
                                            <div className="skeleton-line shimmer" style={{ width: "50%" }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div className="movies-error">
                                <span>⚠️</span>
                                <p>{error}</p>
                                <button onClick={fetchMovies}>Retry</button>
                            </div>
                        ) : movies.length > 0 ? (
                            <div className="movies-grid">
                                {movies.map((movie) => (
                                    <MovieCard
                                        key={movie._id || movie.id || movie.title}
                                        movie={movie}
                                    />

                                ))}
                            </div>
                        ) : (
                            <div className="movies-empty">
                                <span>🎭</span>
                                <p>No movies found matching your filters</p>
                                <button onClick={handleReset}>Clear Filters</button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default MoviesPage;