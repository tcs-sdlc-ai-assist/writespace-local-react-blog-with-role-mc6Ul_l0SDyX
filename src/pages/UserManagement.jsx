import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { UserRow } from '../components/UserRow.jsx';
import { getSession, getUsers, addUser } from '../utils/storage.js';
import { logout } from '../utils/auth.js';

const ADMIN_USER = {
  id: 'admin-uuid-001',
  displayName: 'Admin',
  username: 'admin',
  role: 'admin',
  createdAt: '2024-01-01T00:00:00.000Z',
};

/**
 * Admin-only user management page at '/admin/users'.
 * Create User form at top with Display Name, Username, Password, Role fields.
 * Validates required fields and username uniqueness.
 * Lists all users (including hard-coded admin) with avatar, display name, username,
 * role badge, created date, and delete button.
 * Delete uses window.confirm(). Hard-coded admin and self-delete disabled.
 * Uses Navbar and UserRow.
 * @returns {JSX.Element}
 */
export function UserManagement() {
  const [session, setSessionState] = useState(null);
  const [users, setUsers] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
    loadUsers();
  }, [navigate]);

  function loadUsers() {
    const allUsers = getUsers();
    setUsers(allUsers);
  }

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  function handleCreateUser(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedDisplayName = displayName.trim();
    const trimmedUsername = username.trim();

    if (!trimmedDisplayName || !trimmedUsername || !password) {
      setError('All fields are required.');
      return;
    }

    if (trimmedUsername === 'admin') {
      setError('Username is already taken.');
      return;
    }

    const existingUsers = getUsers();
    const exists = existingUsers.some((u) => u.username === trimmedUsername);
    if (exists) {
      setError('Username is already taken.');
      return;
    }

    const newUser = {
      id: crypto.randomUUID(),
      displayName: trimmedDisplayName,
      username: trimmedUsername,
      password,
      role,
      createdAt: new Date().toISOString(),
    };

    addUser(newUser);
    loadUsers();

    setDisplayName('');
    setUsername('');
    setPassword('');
    setRole('user');
    setSuccess(`User "${trimmedDisplayName}" created successfully.`);
  }

  function handleDeleteUser(userId) {
    const confirmed = window.confirm('Are you sure you want to delete this user? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    try {
      const allUsers = getUsers();
      const filtered = allUsers.filter((u) => u.id !== userId);
      localStorage.setItem('writespace_users', JSON.stringify(filtered));
      loadUsers();
      setSuccess('User deleted successfully.');
      setError('');
    } catch (err) {
      console.warn('Failed to delete user:', err);
      setError('Failed to delete user. Please try again.');
    }
  }

  if (!session) {
    return null;
  }

  const allDisplayUsers = [ADMIN_USER, ...users];

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navbar session={session} onLogout={handleLogout} />

      <main className="mx-auto max-w-wide px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-800">Manage Users</h1>
          <p className="mt-2 text-sm text-secondary-500">
            Create new user accounts and manage existing ones.
          </p>
        </div>

        {/* Create User Form */}
        <div className="rounded-lg bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-secondary-800">Create New User</h2>

          {error && (
            <div className="mt-4 rounded-lg bg-error-50 px-4 py-3 text-sm font-medium text-error-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-lg bg-success-50 px-4 py-3 text-sm font-medium text-success-700">
              {success}
            </div>
          )}

          <form onSubmit={handleCreateUser} className="mt-6 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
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
                  placeholder="Enter display name"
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
                  htmlFor="role"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                className="rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Create User
              </button>
            </div>
          </form>
        </div>

        {/* Users List */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-secondary-800">
            All Users ({allDisplayUsers.length})
          </h2>

          {allDisplayUsers.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-lg bg-white py-12 shadow-sm">
              <p className="text-lg font-medium text-secondary-500">No users found</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {allDisplayUsers.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  currentSession={session}
                  onDelete={handleDeleteUser}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default UserManagement;