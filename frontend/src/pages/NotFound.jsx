import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="not-found">
      <p className="eyebrow">404</p>
      <h2>That page wandered off.</h2>
      <Link className="button primary" to="/dashboard">
        Back to dashboard
      </Link>
    </div>
  );
}
