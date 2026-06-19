import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { getSession, getPosts, deletePost } from '../utils/storage.js';
import { logout, isOwner } from '../utils/auth.js';

/**
 * Formats an ISO date string into a human-readable format.
 * @param {string} dateStr - ISO date string.
 * @returns {string} Formatted date string.
 */
function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr || 'Unknown';
  }
}

/**
 * Single blog post reader page at '/blog/:id'.
 * Displays title, author avatar, author name, formatted date, and full content.
 * Admin sees edit/delete buttons on all posts; user sees edit/delete only on own posts.
 * Delete uses window.confirm(), removes post from localStorage, redirects to /blogs.
 * Invalid/missing ID shows 'Post not found' message. Uses Navbar and Avatar.
 * @returns {JSX.Element}
 */
export function ReadBlog() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSessionState] = useState(null);
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentSession = getSession();
    if (!currentSession) {
      navigate('/login', { replace: true });
      return;
    }
    setSessionState(currentSession);

    const posts = getPosts();
    const found = posts.find((p) => p.id === id);

    if (!found) {
      setNotFound(true);
    } else {
      setPost(found);
    }

    setLoading(false);
  }, [id, navigate]);

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  function handleDelete() {
    if (!post) {
      return;
    }

    const confirmed = window.confirm('Are you sure you want to delete this post? This action cannot be undone.');

    if (!confirmed) {
      return;
    }

    deletePost(post.id);
    navigate('/blogs', { replace: true });
  }

  if (!session || loading) {
    return null;
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-secondary-50">
        <Navbar session={session} onLogout={handleLogout} />

        <main className="mx-auto max-w-content px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center rounded-lg bg-white py-20 shadow-sm">
            <p className="text-lg font-medium text-secondary-500">Post not found</p>
            <p className="mt-2 text-sm text-secondary-400">
              The post you are looking for does not exist or has been removed.
            </p>
            <Link
              to="/blogs"
              className="mt-6 rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              Back to Blogs
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const canEdit = isOwner(session, post.authorId);

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navbar session={session} onLogout={handleLogout} />

      <main className="mx-auto max-w-content px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-lg bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-secondary-800">
            {post.title}
          </h1>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar role={post.authorId === 'admin-uuid-001' ? 'admin' : 'user'} />
              <div>
                <p className="text-sm font-medium text-secondary-700">{post.authorName}</p>
                <p className="text-xs text-secondary-400">{formatDate(post.createdAt)}</p>
              </div>
            </div>

            {canEdit && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/edit/${post.id}`}
                  className="rounded-lg bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100"
                >
                  <span className="flex items-center gap-1.5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    Edit
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg bg-error-50 px-4 py-2 text-sm font-medium text-error-700 transition-colors hover:bg-error-500 hover:text-white"
                >
                  <span className="flex items-center gap-1.5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Delete
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 whitespace-pre-wrap text-sm leading-relaxed text-secondary-700">
            {post.content}
          </div>
        </article>

        <div className="mt-8">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-secondary-600 transition-colors hover:bg-secondary-100 hover:text-secondary-800"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to Blogs
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ReadBlog;