import { getUsers, addUser, getSession, setSession, clearSession } from './storage.js';

const ADMIN_USER = {
  id: 'admin-uuid-001',
  displayName: 'Admin',
  username: 'admin',
  password: 'admin123',
  role: 'admin',
  createdAt: '2024-01-01T00:00:00.000Z',
};

/**
 * Attempts to log in a user with the given credentials.
 * Checks the hard-coded admin account first, then localStorage users.
 * @param {string} username - The username to authenticate.
 * @param {string} password - The password to authenticate.
 * @returns {Object|null} The session object on success, or null on failure.
 */
export function login(username, password) {
  if (!username || !password) {
    return null;
  }

  if (username === ADMIN_USER.username && password === ADMIN_USER.password) {
    const session = {
      userId: ADMIN_USER.id,
      username: ADMIN_USER.username,
      displayName: ADMIN_USER.displayName,
      role: ADMIN_USER.role,
    };
    setSession(session);
    return session;
  }

  const users = getUsers();
  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return null;
  }

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
  setSession(session);
  return session;
}

/**
 * Logs out the current user by clearing the session.
 */
export function logout() {
  clearSession();
}

/**
 * Registers a new user with the given details.
 * Validates that all fields are provided and the username is unique.
 * @param {string} displayName - The display name for the new user.
 * @param {string} username - The desired username.
 * @param {string} password - The desired password.
 * @returns {Object|null} The session object on success, or null on failure.
 */
export function register(displayName, username, password) {
  if (!displayName || !username || !password) {
    return null;
  }

  if (username === ADMIN_USER.username) {
    return null;
  }

  const users = getUsers();
  const exists = users.some((u) => u.username === username);

  if (exists) {
    return null;
  }

  const newUser = {
    id: crypto.randomUUID(),
    displayName,
    username,
    password,
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  addUser(newUser);

  const session = {
    userId: newUser.id,
    username: newUser.username,
    displayName: newUser.displayName,
    role: newUser.role,
  };
  setSession(session);
  return session;
}

/**
 * Checks if the given session belongs to an admin user.
 * @param {Object|null} session - The session object to check.
 * @returns {boolean} True if the session user has the admin role.
 */
export function isAdmin(session) {
  if (!session) {
    return false;
  }
  return session.role === 'admin';
}

/**
 * Checks if the given session user is the owner of a post (by authorId) or is an admin.
 * @param {Object|null} session - The session object to check.
 * @param {string} authorId - The author ID of the post.
 * @returns {boolean} True if the session user is the owner or an admin.
 */
export function isOwner(session, authorId) {
  if (!session) {
    return false;
  }
  if (session.role === 'admin') {
    return true;
  }
  return session.userId === authorId;
}