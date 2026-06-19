import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Avatar } from './Avatar.jsx';
import { isOwner } from '../utils/auth.js';

const accentColors = [
  'border-primary-500',
  'border-accent-500',
  'border-success-500',
  'border-warning-500',
  'border-error-500',
];

/**
 * Formats an ISO date string into a human-readable format.
 * @param {string} dateStr - ISO date string.
 * @returns {string} Formatted date string.
 */
function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr || 'Unknown';
  }
}

/**
 * Returns a content excerpt truncated to 100 characters.
 * @param {string} content - The full content string.
 * @returns {string} The truncated excerpt.
 */
function getExcerpt(content) {
  if (!content) {
    return '';
  }
  if (content.length <= 100) {
    return content;
  }
  return content.slice(0, 100) + '…';
}

/**
 * Reusable blog post card component.
 * Displays title, content excerpt (first 100 chars), formatted date, author name with avatar,
 * and accent border by index. Shows edit icon (pencil) based on ownership rules.
 * Links to /blog/:id for reading and /edit/:id for editing.
 * @param {Object} props
 * @param {Object} props.post - The post object to display.
 * @param {string} props.post.id - The post's unique ID.
 * @param {string} props.post.title - The post's title.
 * @param {string} props.post.content - The post's content.
 * @param {string} props.post.createdAt - The post's creation date ISO string.
 * @param {string} props.post.authorId - The post's author ID.
 * @param {string} props.post.authorName - The post's author display name.
 * @param {number} props.index - The index of the post in the list (used for accent color).
 * @param {Object|null} props.session - The current logged-in user's session.
 * @returns {JSX.Element}
 */
export function BlogCard({ post, index, session }) {
  const borderColor = accentColors[index % accentColors.length];
  const canEdit = session ? isOwner(session, post.authorId) : false;

  return (
    <div className={`rounded-lg border-l-4 ${borderColor} bg-white p-6 shadow-sm transition-shadow hover:shadow-md`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Link to={`/blog/${post.id}`} className="group">
            <h3 className="text-lg font-semibold text-secondary-800 group-hover:text-primary-600 transition-colors">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2 text-sm text-secondary-500 leading-relaxed">
            {getExcerpt(post.content)}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Avatar role={post.authorId === 'admin-uuid-001' ? 'admin' : 'user'} />
            <div>
              <p className="text-sm font-medium text-secondary-700">{post.authorName}</p>
              <p className="text-xs text-secondary-400">{formatDate(post.createdAt)}</p>
            </div>
          </div>
        </div>
        {canEdit && (
          <Link
            to={`/edit/${post.id}`}
            title="Edit post"
            className="flex-shrink-0 rounded-lg p-2 text-secondary-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  );
}

BlogCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
  }).isRequired,
  index: PropTypes.number,
  session: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string,
    displayName: PropTypes.string,
    role: PropTypes.string,
  }),
};

BlogCard.defaultProps = {
  index: 0,
  session: null,
};

export default BlogCard;