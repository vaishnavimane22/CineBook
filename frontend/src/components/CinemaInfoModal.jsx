import "./CinemaInfoModal.css";

const CinemaInfoModal = ({ cinema, onClose }) => {
  if (!cinema) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="cinema-modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="cinema-modal-header">
          <h2 className="cinema-modal-name">{cinema.name}</h2>
          <span className="cinema-modal-city">{cinema.city}</span>
        </div>

        <div className="cinema-modal-info">
          <div className="info-row">
            <span className="info-icon">📍</span>
            <span>{cinema.address || "Address not available"}</span>
          </div>
          {cinema.facilities && cinema.facilities.length > 0 && (
            <div className="info-row">
              <span className="info-icon">✨</span>
              <div className="facilities-list">
                {cinema.facilities.map((f) => (
                  <span key={f} className="facility-tag">{f}</span>
                ))}
              </div>
            </div>
          )}
          {cinema.totalScreens && (
            <div className="info-row">
              <span className="info-icon">🎬</span>
              <span>{cinema.totalScreens} Screen{cinema.totalScreens > 1 ? "s" : ""}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CinemaInfoModal;