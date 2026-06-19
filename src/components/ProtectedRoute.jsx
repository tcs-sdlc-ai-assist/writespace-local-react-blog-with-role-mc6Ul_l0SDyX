import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import { getSession } from '../utils/storage.js';

/**
 * Route guard wrapper component.
 * Checks session from localStorage. If no session, redirects to /login.
 * If role prop is specified (e.g., 'admin') and session role doesn't match, redirects to /blogs.
 * Otherwise renders children.
 * @param {Object} props
 * @param {string} [props.role] - Optional required role for access (e.g., 'admin').
 * @param {React.ReactNode} props.children - The child elements to render when access is granted.
 * @returns {JSX.Element}
 */
export function ProtectedRoute({ role, children }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (role && session.role !== role) {
    return <Navigate to="/blogs" replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  role: PropTypes.string,
  children: PropTypes.node.isRequired,
};

ProtectedRoute.defaultProps = {
  role: undefined,
};

export default ProtectedRoute;