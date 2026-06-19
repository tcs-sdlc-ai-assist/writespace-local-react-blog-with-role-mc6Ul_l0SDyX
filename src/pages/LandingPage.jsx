import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { BlogCard } from '../components/BlogCard.jsx';
import { getPosts, getSession } from '../utils/storage.js';
import { logout } from '../utils/auth.js';

/**
 * Public landing page component.
 * Displays hero section with gradient background, features section with 3 cards,
 * latest posts preview (up to 3 most recent), and footer.
 * Uses PublicNavbar for navigation.
 * @returns {JSX.Element}
 */
export function LandingPage() {
  const [session, setSessionState] = useState(null);
  const [latestPosts, setLatestPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const currentSession = getSession();
    setSessionState(currentSession);

    const posts = getPosts();
    const sorted = [...posts].sort((a, b) => {
      try {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } catch {
        return 0;
      }
    });
    setLatestPosts(sorted.slice(0, 3));
  }, []);

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  const features = [
    {
      icon: '🔐',
      title: 'Role-Based Access',
      description: 'Admins and users have distinct permissions. Admins can manage all content and users, while regular users can create and edit their own posts.',
    },
    {
      icon: '✏️',
      title: 'Easy Blogging',
      description: 'Create, edit, and manage your blog posts with a simple and intuitive interface. Share your thoughts with the world in just a few clicks.',
    },
    {
      icon: '💾',
      title: 'Local Storage',
      description: 'All your data is stored securely in your browser. No external servers needed — your content stays with you, always available offline.',
    },
  ];

  return (
    <div className="min-h-screen bg-secondary-50">
      <PublicNavbar session={session} onLogout={handleLogout} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-accent-600 to-accent-700">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative mx-auto max-w-wide px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              <span className="font-serif">WriteSpace</span>
            </h1>
            <p className="mx-auto mt-6 max-w-prose text-lg leading-relaxed text-white/90">
              A modern blogging platform where ideas come to life. Write, share, and manage your content with ease — all from your browser.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              {session ? (
                <Link
                  to="/create"
                  className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow-sm transition-colors hover:bg-secondary-100"
                >
                  Write a Post
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow-sm transition-colors hover:bg-secondary-100"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-lg border-2 border-white px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-wide px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-secondary-800 sm:text-4xl">
            Why <span className="font-serif text-primary-600">WriteSpace</span>?
          </h2>
          <p className="mx-auto mt-4 max-w-prose text-secondary-500">
            Everything you need to start blogging, right in your browser.
          </p>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-2xl">
                {feature.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-secondary-800">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Posts Section */}
      {latestPosts.length > 0 && (
        <section className="mx-auto max-w-wide px-4 pb-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-secondary-800 sm:text-4xl">
              Latest Posts
            </h2>
            <p className="mx-auto mt-4 max-w-prose text-secondary-500">
              Check out what the community has been writing about.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post, index) => (
              <BlogCard
                key={post.id}
                post={post}
                index={index}
                session={session}
              />
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-secondary-200 bg-white">
        <div className="mx-auto max-w-wide px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2 text-lg font-bold text-primary-600">
              <span className="text-xl">✍️</span>
              <span className="font-serif">WriteSpace</span>
            </div>
            <div className="flex items-center gap-6">
              <Link
                to="/"
                className="text-sm text-secondary-500 transition-colors hover:text-secondary-700"
              >
                Home
              </Link>
              <Link
                to="/login"
                className="text-sm text-secondary-500 transition-colors hover:text-secondary-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm text-secondary-500 transition-colors hover:text-secondary-700"
              >
                Register
              </Link>
            </div>
          </div>
          <div className="mt-8 text-center">
            <p className="text-sm text-secondary-400">
              © {new Date().getFullYear()} WriteSpace. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;