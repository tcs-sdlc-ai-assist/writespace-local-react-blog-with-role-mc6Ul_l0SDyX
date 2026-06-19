import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Avatar } from './Avatar.jsx';

/**
 * Public navigation bar component for guest users.
 * Displays 'WriteSpace' logo/brand, and CTA buttons for Login and Register.
 * If user is already authenticated, shows role-appropriate links instead.
 * @param {Object} props
 * @param {Object|null} props.session - The current logged-in user's session, or null if guest.
 * @param {Function} [props.onLogout] - Callback invoked when the logout button is clicked.
 * @returns {JSX.Element}
 */
export function PublicNavbar({ session, onLogout }) {
  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-wide items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-600 transition-colors hover:text-primary-700">
          <span className="text-2xl">✍️</span>
          <span className="font-serif">WriteSpace</span>
        </Link>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <div className="flex items-center gap-2">
                <Avatar role={session.role} />
                <span className="hidden text-sm font-medium text-secondary-700 sm:inline">
                  {session.displayName}
                </span>
              </div>

              {session.role === 'admin' && (
                <Link
                  to="/admin"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-accent-700 transition-colors hover:bg-accent-50"
                >
                  Dashboard
                </Link>
              )}

              <Link
                to="/create"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50"
              >
                New Post
              </Link>

              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

PublicNavbar.propTypes = {
  session: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }),
  onLogout: PropTypes.func,
};

PublicNavbar.defaultProps = {
  session: null,
  onLogout: () => {},
};

export default PublicNavbar;