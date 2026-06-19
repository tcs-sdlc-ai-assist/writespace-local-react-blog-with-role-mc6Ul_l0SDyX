import PropTypes from 'prop-types';

/**
 * Returns role-distinct JSX for avatar display.
 * Admin gets crown emoji with violet background, user gets book emoji with indigo background.
 * @param {string} role - The role of the user ('admin' or 'user').
 * @returns {JSX.Element} The avatar JSX element.
 */
export function getAvatar(role) {
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent-200 text-sm">
        👑
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-200 text-sm">
      📖
    </span>
  );
}

/**
 * Avatar component that renders a role-based avatar.
 * @param {Object} props
 * @param {string} props.role - The role of the user ('admin' or 'user').
 * @returns {JSX.Element}
 */
export function Avatar({ role }) {
  return getAvatar(role);
}

Avatar.propTypes = {
  role: PropTypes.string,
};

Avatar.defaultProps = {
  role: 'user',
};

export default Avatar;