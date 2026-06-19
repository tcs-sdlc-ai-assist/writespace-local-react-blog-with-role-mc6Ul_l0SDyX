const USERS_KEY = 'writespace_users';
const POSTS_KEY = 'writespace_posts';
const SESSION_KEY = 'writespace_session';

/**
 * Retrieves all users from localStorage.
 * @returns {Array<Object>} Array of user objects, or empty array on failure.
 */
export function getUsers() {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      return [];
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to read users from localStorage:', error);
    return [];
  }
}

/**
 * Adds a user to localStorage.
 * @param {Object} user - The user object to add.
 */
export function addUser(user) {
  try {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.warn('Failed to add user to localStorage:', error);
  }
}

/**
 * Retrieves all posts from localStorage.
 * @returns {Array<Object>} Array of post objects, or empty array on failure.
 */
export function getPosts() {
  try {
    const data = localStorage.getItem(POSTS_KEY);
    if (!data) {
      return [];
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to read posts from localStorage:', error);
    return [];
  }
}

/**
 * Adds a post to localStorage.
 * @param {Object} post - The post object to add.
 */
export function addPost(post) {
  try {
    const posts = getPosts();
    posts.push(post);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch (error) {
    console.warn('Failed to add post to localStorage:', error);
  }
}

/**
 * Updates an existing post in localStorage by matching on id.
 * @param {Object} updatedPost - The post object with updated fields. Must include an id.
 */
export function updatePost(updatedPost) {
  try {
    const posts = getPosts();
    const index = posts.findIndex((p) => p.id === updatedPost.id);
    if (index !== -1) {
      posts[index] = { ...posts[index], ...updatedPost };
      localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    }
  } catch (error) {
    console.warn('Failed to update post in localStorage:', error);
  }
}

/**
 * Deletes a post from localStorage by id.
 * @param {string} id - The id of the post to delete.
 */
export function deletePost(id) {
  try {
    const posts = getPosts();
    const filtered = posts.filter((p) => p.id !== id);
    localStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.warn('Failed to delete post from localStorage:', error);
  }
}

/**
 * Retrieves the current session from localStorage.
 * @returns {Object|null} The session object, or null if not found or on failure.
 */
export function getSession() {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) {
      return null;
    }
    return JSON.parse(data);
  } catch (error) {
    console.warn('Failed to read session from localStorage:', error);
    return null;
  }
}

/**
 * Sets the current session in localStorage.
 * @param {Object} session - The session object to store.
 */
export function setSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (error) {
    console.warn('Failed to set session in localStorage:', error);
  }
}

/**
 * Clears the current session from localStorage.
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.warn('Failed to clear session from localStorage:', error);
  }
}