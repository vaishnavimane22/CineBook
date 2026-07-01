import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { getAvailableSeats } from "../services/cinemaServices";
import { createBooking } from "../services/bookingServices.js";
import toast from "react-hot-toast";
import "./SeatSelectionPage.css";

const SeatSelectionPage = () => {
  const { showtimeId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const { movie, showtime, seatCount } = state || {};

  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [seatLayout, setSeatLayout] = useState({});

  useEffect(() => {
    if (!showtimeId) return;
    const fetchSeats = async () => {
      try {
        const res = await getAvailableSeats(showtimeId);
        
        let seatList = [];
        if (res.layout) {
          res.layout.forEach(sec => {
            sec.rows.forEach(r => {
              r.seats.forEach(num => {
                seatList.push({
                  _id: `${r.label}${num}`,
                  seatNumber: num.toString(),
                  row: r.label,
                  isBooked: r.sold.includes(num),
                  category: sec.name.toLowerCase(),
                  price: parseFloat(sec.price)
                });
              });
            });
          });
        } else {
          seatList = res.seats || res || [];
        }

        setSeats(seatList);

        // Group by row
        const layout = seatList.reduce((acc, seat) => {
          const row = seat.row || seat.seatNumber?.charAt(0) || "A";
          if (!acc[row]) acc[row] = [];
          acc[row].push(seat);
          return acc;
        }, {});
        setSeatLayout(layout);
      } catch (err) {
        toast.error("Failed to load seats");
      } finally {
        setLoading(false);
      }
    };
    fetchSeats();
  }, [showtimeId]);

  const toggleSeat = (seat) => {
    if (seat.isBooked || seat.status === "booked") return;

    setSelectedSeats((prev) => {
      const isSelected = prev.find((s) => s._id === seat._id);
      if (isSelected) return prev.filter((s) => s._id !== seat._id);
      if (prev.length >= seatCount) {
        toast.error(`You can only select ${seatCount} seat${seatCount > 1 ? "s" : ""}`);
        return prev;
      }
      return [...prev, seat];
    });
  };

  const getSeatClass = (seat) => {
    if (seat.isBooked || seat.status === "booked") return "seat booked";
    if (selectedSeats.find((s) => s._id === seat._id)) return "seat selected";
    if (seat.type === "vip" || seat.category === "vip") return "seat vip";
    if (seat.type === "premium" || seat.category === "premium") return "seat premium";
    return "seat available";
  };

  const totalPrice = selectedSeats.reduce((sum, s) => {
    return sum + (s.price || showtime?.price || 200);
  }, 0);

  const handleConfirmBooking = async () => {
    if (selectedSeats.length !== seatCount) {
      toast.error(`Please select exactly ${seatCount} seat${seatCount > 1 ? "s" : ""}`);
      return;
    }
    setBooking(true);
    try {
      const res = await createBooking({
        showId: showtimeId,
        movieId: movie?._id,
        seats: selectedSeats.map((s) => ({ row: s.row, num: s.seatNumber })),
        totalAmount: totalPrice,
      });
      toast.success("Booking confirmed! 🎉");
      navigate(`/bookings/${res.booking?._id || res._id}`, {
        state: { booking: res.booking || res },
      });
    } catch (err) {
      toast.error(err.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  if (!state) {
    return (
      <div className="seat-error">
        <p>Invalid session. Please select a movie and showtime first.</p>
        <button onClick={() => navigate("/movies")}>Browse Movies</button>
      </div>
    );
  }

  return (
    <div className="seat-selection-page">
      <div className="seat-page-inner">
        {/* Header */}
        <div className="seat-page-header">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <div>
            <h1 className="seat-page-title">{movie?.title}</h1>
            <p className="seat-page-meta">
              {showtime?.cinema?.name || "Cinema"} &bull; {showtime?.startTime} &bull;{" "}
              {showtime?.date
                ? new Date(showtime.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })
                : ""}
            </p>
          </div>
        </div>

        {/* Screen indicator */}
        <div className="screen-area">
          <div className="screen-line"></div>
          <span className="screen-label">SCREEN</span>
        </div>

        {/* Seat Map */}
        {loading ? (
          <div className="seats-loading">Loading seat map...</div>
        ) : (
          <div className="seat-map">
            {Object.entries(seatLayout)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([row, rowSeats]) => (
                <div key={row} className="seat-row">
                  <span className="row-label">{row}</span>
                  <div className="row-seats">
                    {rowSeats
                      .sort((a, b) => {
                        const numA = parseInt(a.seatNumber?.replace(/\D/g, "") || a.column);
                        const numB = parseInt(b.seatNumber?.replace(/\D/g, "") || b.column);
                        return numA - numB;
                      })
                      .map((seat) => (
                        <button
                          key={seat._id || seat.seatNumber}
                          className={getSeatClass(seat)}
                          onClick={() => toggleSeat(seat)}
                          title={seat.seatNumber}
                          disabled={seat.isBooked || seat.status === "booked"}
                        >
                          {seat.seatNumber?.replace(/[A-Za-z]/g, "") || seat.column}
                        </button>
                      ))}
                  </div>
                  <span className="row-label">{row}</span>
                </div>
              ))}
          </div>
        )}

        {/* Legend */}
        <div className="seat-legend">
          {[
            { cls: "available", label: "Available" },
            { cls: "selected", label: "Selected" },
            { cls: "booked", label: "Booked" },
            { cls: "vip", label: "VIP" },
            { cls: "premium", label: "Premium" },
          ].map((l) => (
            <div key={l.cls} className="legend-item">
              <div className={`legend-seat ${l.cls}`}></div>
              <span>{l.label}</span>
            </div>
          ))}
        </div>

        {/* Booking Summary */}
        <div className="booking-summary">
          <div className="summary-info">
            <div className="summary-seats">
              {selectedSeats.length > 0 ? (
                <>
                  <span className="summary-label">Selected Seats</span>
                  <span className="summary-value">
                    {selectedSeats.map((s) => s.seatNumber).join(", ")}
                  </span>
                </>
              ) : (
                <span className="summary-label">
                  Select {seatCount} seat{seatCount > 1 ? "s" : ""} to continue
                </span>
              )}
            </div>
            {selectedSeats.length > 0 && (
              <div className="summary-price">
                <span className="summary-label">Total</span>
                <span className="summary-amount">₹{totalPrice}</span>
              </div>
            )}
          </div>
          <button
            className="confirm-btn"
            onClick={handleConfirmBooking}
            disabled={selectedSeats.length !== seatCount || booking}
          >
            {booking ? "Booking..." : `Confirm ${selectedSeats.length}/${seatCount} Seats`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;