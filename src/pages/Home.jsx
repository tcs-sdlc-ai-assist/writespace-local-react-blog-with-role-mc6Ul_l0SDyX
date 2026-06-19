import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { BlogCard } from '../components/BlogCard.jsx';
import { getPosts, getSession } from '../utils/storage.js';
import { logout } from '../utils/auth.js';
import { useNavigate } from 'react-router-dom';

/**
 * Authenticated blog list page at '/blogs'.
 * Displays all posts from localStorage in a responsive grid (1 col mobile, 2 col tablet, 3 col desktop).
 * Cards sorted newest first. Edit icon per ownership rules.
 * Empty state with 'No posts yet' message and 'Write Your First Post' CTA button.
 * Uses Navbar and BlogCard.
 * @returns {JSX.Element}
 */
export function Home() {
  const [session, setSessionState] = useState(null);
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const currentSession = getSession();
    setSessionState(currentSession);

    const allPosts = getPosts();
    const sorted = [...allPosts].sort((a, b) => {
      try {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } catch {
        return 0;
      }
    });
    setPosts(sorted);
  }, []);

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navbar session={session} onLogout={handleLogout} />

      <main className="mx-auto max-w-wide px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-800">All Posts</h1>
          <p className="mt-2 text-sm text-secondary-500">
            Browse the latest blog posts from the community.
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg bg-white py-20 shadow-sm">
            <p className="text-lg font-medium text-secondary-500">No posts yet</p>
            <p className="mt-2 text-sm text-secondary-400">
              Be the first to share your thoughts with the community.
            </p>
            <Link
              to="/create"
              className="mt-6 rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              Write Your First Post
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <BlogCard
                key={post.id}
                post={post}
                index={index}
                session={session}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;