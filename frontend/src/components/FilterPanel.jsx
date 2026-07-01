import "./FilterPanel.css";

const GENRES = ["Action", "Comedy", "Drama", "Horror", "Thriller", "Romance", "Sci-Fi", "Animation", "Adventure", "Crime"];

const FilterPanel = ({ filters, onChange, onReset }) => {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filters</h3>
        <button className="filter-reset" onClick={onReset}>Reset</button>
      </div>

      {/* Status */}
      <div className="filter-group">
        <label className="filter-label">Status</label>
        <div className="filter-options">
          {["all", "now_showing", "upcoming"].map((s) => (
            <button
              key={s}
              className={`filter-chip ${filters.status === s ? "active" : ""}`}
              onClick={() => handleChange("status", s)}
            >
              {s === "all" ? "All" : s === "now_showing" ? "Now Showing" : "Upcoming"}
            </button>
          ))}
        </div>
      </div>

      {/* Genre */}
      <div className="filter-group">
        <label className="filter-label">Genre</label>
        <div className="filter-options wrap">
          <button
            className={`filter-chip ${!filters.genre ? "active" : ""}`}
            onClick={() => handleChange("genre", "")}
          >
            All
          </button>
          {GENRES.map((g) => (
            <button
              key={g}
              className={`filter-chip ${filters.genre === g ? "active" : ""}`}
              onClick={() => handleChange("genre", g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="filter-group">
        <label className="filter-label">Language</label>
        <div className="filter-options">
          {["All", "English", "Hindi", "Tamil", "Telugu"].map((l) => (
            <button
              key={l}
              className={`filter-chip ${(filters.language || "All") === l ? "active" : ""}`}
              onClick={() => handleChange("language", l === "All" ? "" : l)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      {/* <div className="filter-group">
        <label className="filter-label">Sort By</label>
        <select
          className="filter-select"
          value={filters.sort || ""}
          onChange={(e) => handleChange("sort", e.target.value)}
        >
          <option value="">Default</option>
          <option value="rating">Top Rated</option>
          <option value="releaseDate">Release Date</option>
          <option value="title">A–Z</option>
        </select>
      </div> */}
    </div>
  );
};

export default FilterPanel;