import { format } from "date-fns";
import "./BookingTicket.css";

const STATUS_MAP = {
  confirmed: { label: "Confirmed", color: "#22c55e" },
  success: { label: "Confirmed", color: "#22c55e" },
  pending: { label: "Pending", color: "#ffc800" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
  completed: { label: "Completed", color: "#6366f1" },
};

const BookingTicket = ({ booking, onCancel }) => {
  const {
    id,
    movieTitle,
    cinemaName,
    date,
    time,
    seats = [],
    amountPaid,
    status,
    bookingDate,
  } = booking;

  const statusInfo = STATUS_MAP[status?.toLowerCase()] || STATUS_MAP.pending;

  return (
    <div className={`booking-ticket ${status?.toLowerCase()}`}>
      {/* Header strip */}
      <div className="ticket-header">
        <div className="ticket-movie-info">
          <h3 className="ticket-movie-title">{movieTitle || "Unknown Movie"}</h3>
          <span className="ticket-cinema">{cinemaName || "Cinema"}</span>
        </div>
        <span className="ticket-status" style={{ background: `${statusInfo.color}22`, color: statusInfo.color }}>
          {statusInfo.label}
        </span>
      </div>

      {/* Divider */}
      <div className="ticket-divider">
        <div className="hole left"></div>
        <div className="dashes"></div>
        <div className="hole right"></div>
      </div>

      {/* Details */}
      <div className="ticket-body">
        <div className="ticket-detail">
          <span className="detail-label">Date</span>
          <span className="detail-value">{date || "N/A"}</span>
        </div>
        <div className="ticket-detail">
          <span className="detail-label">Time</span>
          <span className="detail-value">{time || "N/A"}</span>
        </div>
        <div className="ticket-detail">
          <span className="detail-label">Seats</span>
          <span className="detail-value seats-value">
            {seats.join(", ")}
          </span>
        </div>
        <div className="ticket-detail">
          <span className="detail-label">Amount</span>
          <span className="detail-value price-value">₹{amountPaid}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="ticket-footer">
        <span className="ticket-id">#{id?.slice(-8).toUpperCase()}</span>
        {status === "SUCCESS" || status === "pending" || status === "confirmed" ? (
          <button className="cancel-btn" onClick={() => onCancel(id)}>
            Cancel
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default BookingTicket;