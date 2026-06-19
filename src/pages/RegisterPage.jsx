import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { register, logout } from '../utils/auth.js';
import { getSession, getUsers } from '../utils/storage.js';

/**
 * Registration page component at '/register'.
 * Form with Display Name, Username, Password, and Confirm Password fields. All required.
 * Validates password match and username uniqueness. On success, calls auth.register(),
 * writes session, and redirects to /blogs. Shows inline errors. Link to /login.
 * Uses PublicNavbar. Already-authenticated users redirected to their home.
 * @returns {JSX.Element}
 */
export function RegisterPage() {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [session, setSessionState] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const currentSession = getSession();
    if (currentSession) {
      if (currentSession.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/blogs', { replace: true });
      }
    }
  }, [navigate]);

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!displayName.trim() || !username.trim() || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (username.trim() === 'admin') {
      setError('Username is already taken.');
      return;
    }

    const users = getUsers();
    const exists = users.some((u) => u.username === username.trim());
    if (exists) {
      setError('Username is already taken.');
      return;
    }

    const result = register(displayName.trim(), username.trim(), password);

    if (!result) {
      setError('Registration failed. Please try again.');
      return;
    }

    navigate('/blogs', { replace: true });
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <PublicNavbar session={session} onLogout={handleLogout} />

      <div className="mx-auto flex max-w-content items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-secondary-800">
              Create Account
            </h1>
            <p className="mt-2 text-sm text-secondary-500">
              Join <span className="font-serif text-primary-600">WriteSpace</span> and start writing
            </p>
          </div>

          <div className="mt-8 rounded-lg bg-white p-8 shadow-sm">
            {error && (
              <div className="mb-6 rounded-lg bg-error-50 px-4 py-3 text-sm font-medium text-error-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="displayName"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Display Name
                </label>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="Enter your display name"
                />
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="Choose a username"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="Create a password"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="Confirm your password"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Create Account
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-secondary-500">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 transition-colors hover:text-primary-700"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;