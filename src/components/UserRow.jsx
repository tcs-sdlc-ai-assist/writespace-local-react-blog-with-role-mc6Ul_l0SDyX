import PropTypes from 'prop-types';
import { Avatar } from './Avatar.jsx';

/**
 * User table row/card component for admin user management.
 * Displays avatar, display name, username, role badge, created date, and delete button.
 * Delete button is disabled for the hard-coded admin account and for self-delete scenarios.
 * @param {Object} props
 * @param {Object} props.user - The user object to display.
 * @param {string} props.user.id - The user's unique ID.
 * @param {string} props.user.displayName - The user's display name.
 * @param {string} props.user.username - The user's username.
 * @param {string} props.user.role - The user's role ('admin' or 'user').
 * @param {string} props.user.createdAt - The user's creation date ISO string.
 * @param {Object} props.currentSession - The current logged-in user's session.
 * @param {string} props.currentSession.userId - The current session user's ID.
 * @param {Function} props.onDelete - Callback invoked with the user's id when delete is clicked.
 * @returns {JSX.Element}
 */
export function UserRow({ user, currentSession, onDelete }) {
  const isHardCodedAdmin = user.username === 'admin';
  const isSelf = currentSession && currentSession.userId === user.id;
  const isDeleteDisabled = isHardCodedAdmin || isSelf;

  let tooltipText = '';
  if (isHardCodedAdmin) {
    tooltipText = 'Cannot delete the default admin account';
  } else if (isSelf) {
    tooltipText = 'Cannot delete your own account';
  }

  const formattedDate = (() => {
    try {
      return new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return user.createdAt || 'Unknown';
    }
  })();

  return (
    <div className="flex items-center justify-between rounded-lg bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center gap-4">
        <Avatar role={user.role} />
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-secondary-800">{user.displayName}</span>
            {user.role === 'admin' ? (
              <span className="inline-flex items-center rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-medium text-accent-700">
                Admin
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                User
              </span>
            )}
          </div>
          <p className="text-sm text-secondary-500">@{user.username}</p>
          <p className="text-xs text-secondary-400">Joined {formattedDate}</p>
        </div>
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => onDelete(user.id)}
          disabled={isDeleteDisabled}
          title={tooltipText}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            isDeleteDisabled
              ? 'cursor-not-allowed bg-secondary-100 text-secondary-400'
              : 'bg-error-50 text-error-700 hover:bg-error-500 hover:text-white'
          }`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

UserRow.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
  currentSession: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }),
  onDelete: PropTypes.func.isRequired,
};

UserRow.defaultProps = {
  currentSession: null,
};

export default UserRow;