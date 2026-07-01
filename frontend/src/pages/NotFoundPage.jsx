import { useNavigate } from "react-router-dom";
import "./NotFoundPage.css";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="not-found-page">
      <div className="nf-content">
        <div className="nf-icon">🎬</div>
        <h1 className="nf-code">404</h1>
        <h2 className="nf-title">Page Not Found</h2>
        <p className="nf-sub">The page you're looking for doesn't exist or has been moved.</p>
        <div className="nf-actions">
          <button className="nf-home-btn" onClick={() => navigate("/")}>Go Home</button>
          <button className="nf-back-btn" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
