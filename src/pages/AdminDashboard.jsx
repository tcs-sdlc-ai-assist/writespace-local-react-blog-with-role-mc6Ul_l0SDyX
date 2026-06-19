import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { getSession, getPosts, getUsers, deletePost } from '../utils/storage.js';
import { logout } from '../utils/auth.js';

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
 * Admin-only dashboard page at '/admin'.
 * Gradient banner header with welcome message. Four StatCards: Total Posts, Total Users,
 * Admins count, Users count. Quick-action buttons: 'Write New Post' and 'Manage Users'.
 * Recent 5 posts listed with title, date, and inline edit/delete controls.
 * Uses Navbar and StatCard.
 * @returns {JSX.Element}
 */
export function AdminDashboard() {
  const [session, setSessionState] = useState(null);
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const currentSession = getSession();
    if (!currentSession) {
      navigate('/login', { replace: true });
      return;
    }
    if (currentSession.role !== 'admin') {
      navigate('/blogs', { replace: true });
      return;
    }
    setSessionState(currentSession);
    loadData();
  }, [navigate]);

  function loadData() {
    const allPosts = getPosts();
    const sorted = [...allPosts].sort((a, b) => {
      try {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } catch {
        return 0;
      }
    });
    setPosts(sorted);

    const allUsers = getUsers();
    setUsers(allUsers);
  }

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  function handleDelete(postId) {
    const confirmed = window.confirm('Are you sure you want to delete this post? This action cannot be undone.');
    if (!confirmed) {
      return;
    }
    deletePost(postId);
    loadData();
  }

  if (!session) {
    return null;
  }

  const totalPosts = posts.length;
  const totalUsers = users.length + 1; // +1 for hard-coded admin
  const adminCount = users.filter((u) => u.role === 'admin').length + 1; // +1 for hard-coded admin
  const userCount = users.filter((u) => u.role === 'user').length;
  const recentPosts = posts.slice(0, 5);

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navbar session={session} onLogout={handleLogout} />

      {/* Gradient Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-accent-600 via-primary-600 to-primary-700">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative mx-auto max-w-wide px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Welcome back, {session.displayName} 👋
          </h1>
          <p className="mt-2 text-lg text-white/80">
            Here&apos;s an overview of your WriteSpace platform.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-wide px-4 py-12 sm:px-6 lg:px-8">
        {/* Stat Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Posts" value={totalPosts} icon="📝" color="primary" />
          <StatCard title="Total Users" value={totalUsers} icon="👥" color="accent" />
          <StatCard title="Admins" value={adminCount} icon="🛡️" color="warning" />
          <StatCard title="Users" value={userCount} icon="👤" color="success" />
        </div>

        {/* Quick Actions */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-secondary-800">Quick Actions</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link
              to="/create"
              className="rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              Write New Post
            </Link>
            <Link
              to="/admin/users"
              className="rounded-lg bg-accent-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-600"
            >
              Manage Users
            </Link>
          </div>
        </div>

        {/* Recent Posts */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-secondary-800">Recent Posts</h2>
          {recentPosts.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-lg bg-white py-12 shadow-sm">
              <p className="text-lg font-medium text-secondary-500">No posts yet</p>
              <p className="mt-2 text-sm text-secondary-400">
                Create the first post to get started.
              </p>
              <Link
                to="/create"
                className="mt-6 rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
              >
                Write Your First Post
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between rounded-lg bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/blog/${post.id}`}
                      className="text-sm font-semibold text-secondary-800 transition-colors hover:text-primary-600"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-1 text-xs text-secondary-400">
                      {formatDate(post.createdAt)} · by {post.authorName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/edit/${post.id}`}
                      title="Edit post"
                      className="rounded-lg p-2 text-secondary-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      title="Delete post"
                      className="rounded-lg p-2 text-secondary-400 transition-colors hover:bg-error-50 hover:text-error-700"
                    >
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
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;