import { useState } from "react";
import "./SeatCountModal.css";

const SeatCountModal = ({ onConfirm, onClose, maxSeats = 10 }) => {
  const [count, setCount] = useState(1);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2 className="modal-title">How many seats?</h2>
        <p className="modal-subtitle">Select number of tickets (max {maxSeats})</p>

        <div className="seat-count-control">
          <button
            className="count-btn"
            onClick={() => setCount((c) => Math.max(1, c - 1))}
          >−</button>
          <span className="count-display">{count}</span>
          <button
            className="count-btn"
            onClick={() => setCount((c) => Math.min(maxSeats, c + 1))}
          >+</button>
        </div>

        <div className="seat-count-quick">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              className={`quick-btn ${count === n ? "active" : ""}`}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>

        <button
          className="modal-confirm-btn"
          onClick={() => onConfirm(count)}
        >
          Proceed to Seat Selection →
        </button>
      </div>
    </div>
  );
};

export default SeatCountModal;