import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Carousel.css";

// Static hero slides — swap poster URLs as needed
const SLIDES = [
  {
    id: 1,
    title: "Book Your Next Cinematic Experience",
    subtitle: "Thousands of shows. Hundreds of cinemas. One platform.",
    bg: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
    cta: "Explore Movies",
    link: "/movies",
  },
  {
    id: 2,
    title: "Now Showing — Fresh Releases Every Week",
    subtitle: "Get your tickets before they sell out.",
    bg: "linear-gradient(135deg, #1a0000, #4a0000, #200000)",
    cta: "Now Showing",
    link: "/movies?status=now_showing",
  },
  {
    id: 3,
    title: "Upcoming Blockbusters — Be The First",
    subtitle: "Plan ahead. Reserve your seats for upcoming releases.",
    bg: "linear-gradient(135deg, #002200, #004400, #001a00)",
    cta: "Upcoming Movies",
    link: "/movies?status=upcoming",
  },
];

const Carousel = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[current];

  return (
    <div className="carousel">
      <div
        className="carousel-slide"
        style={{ background: slide.bg }}
        key={slide.id}
      >
        <div className="carousel-content">
          <h1 className="carousel-title">{slide.title}</h1>
          <p className="carousel-subtitle">{slide.subtitle}</p>
          <button
            className="carousel-cta"
            onClick={() => navigate(slide.link)}
          >
            {slide.cta} →
          </button>
        </div>
        <div className="carousel-decoration">
          <div className="deco-circle c1"></div>
          <div className="deco-circle c2"></div>
          <div className="deco-circle c3"></div>
        </div>
      </div>

      {/* Dots */}
      <div className="carousel-dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`dot ${i === current ? "active" : ""}`}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>
    </div>
  );
};

export default Carousel;