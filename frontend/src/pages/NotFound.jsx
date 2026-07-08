import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-center px-4">
    <h1 className="text-4xl font-bold text-ink mb-2">404</h1>
    <p className="text-sm text-ink-muted mb-6">This page doesn't exist.</p>
    <Link
      to="/login"
      className="text-brand-600 font-medium hover:text-brand-700 text-sm"
    >
      Back to sign in
    </Link>
  </div>
);

export default NotFound;
