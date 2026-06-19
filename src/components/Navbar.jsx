import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from './Avatar.jsx';
import { logout } from '../utils/auth.js';

/**
 * Authenticated navigation bar component.
 * Displays 'WriteSpace' logo, role-aware navigation links (Blogs, Write, Admin Dashboard for admins,
 * Manage Users for admins), user avatar with display name, and Logout button.
 * Logout clears session and redirects to landing page. Sticky positioning.
 * @param {Object} props
 * @param {Object} props.session - The current logged-in user's session.
 * @param {string} props.session.userId - The session user's ID.
 * @param {string} props.session.username - The session user's username.
 * @param {string} props.session.displayName - The session user's display name.
 * @param {string} props.session.role - The session user's role ('admin' or 'user').
 * @param {Function} [props.onLogout] - Optional callback invoked after logout completes.
 * @returns {JSX.Element}
 */
export function Navbar({ session, onLogout }) {
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    if (onLogout) {
      onLogout();
    }
    navigate('/');
  }

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-wide items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-600 transition-colors hover:text-primary-700">
            <span className="text-2xl">✍️</span>
            <span className="font-serif">WriteSpace</span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            <Link
              to="/"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-secondary-600 transition-colors hover:bg-secondary-100 hover:text-secondary-800"
            >
              Blogs
            </Link>
            <Link
              to="/create"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50"
            >
              Write
            </Link>
            {session.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-accent-700 transition-colors hover:bg-accent-50"
                >
                  Admin Dashboard
                </Link>
                <Link
                  to="/admin/users"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-accent-700 transition-colors hover:bg-accent-50"
                >
                  Manage Users
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Avatar role={session.role} />
            <span className="hidden text-sm font-medium text-secondary-700 sm:inline">
              {session.displayName}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

Navbar.propTypes = {
  session: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func,
};

Navbar.defaultProps = {
  onLogout: undefined,
};

export default Navbar;