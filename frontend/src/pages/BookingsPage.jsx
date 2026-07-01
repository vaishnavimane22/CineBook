import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserBookings, cancelBooking } from "../services/bookingServices.js";
import BookingTicket from "../components/BookingTicket";
import AccountPanel from "../components/AccountPanel";
import toast from "react-hot-toast";
import "./BookingsPage.css";

const TABS = ["all", "confirmed", "pending", "cancelled", "completed"];

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await getUserBookings();
      setBookings(res.bookings || res || []);
    } catch (err) {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking(bookingId);
      toast.success("Booking cancelled");
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err) {
      toast.error(err.message || "Failed to cancel booking");
    }
  };

  const filtered =
    activeTab === "all" 
      ? bookings 
      : bookings.filter((b) => {
          const s = b.status?.toLowerCase();
          if (activeTab === "confirmed" && s === "success") return true;
          return s === activeTab;
        });

  return (
    <div className="bookings-page">
      <div className="bookings-inner">
        <aside className="bookings-sidebar">
          <AccountPanel />
        </aside>

        <main className="bookings-main">
          <h1 className="bookings-title">My Bookings</h1>

          {/* Tabs */}
          <div className="booking-tabs">
            {TABS.map((tab) => (
              <button
                key={tab}
                className={`booking-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab !== "all" && (
                  <span className="tab-count">
                    {bookings.filter((b) => {
                      const s = b.status?.toLowerCase();
                      if (tab === "confirmed" && s === "success") return true;
                      return s === tab;
                    }).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="bookings-loading">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="booking-skeleton shimmer"></div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="bookings-grid">
              {filtered.map((booking) => (
                <BookingTicket
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          ) : (
            <div className="bookings-empty">
              <span>🎟️</span>
              <p>No {activeTab === "all" ? "" : activeTab} bookings found</p>
              {activeTab === "all" && (
                <button onClick={() => navigate("/movies")}>Browse Movies</button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default BookingsPage;