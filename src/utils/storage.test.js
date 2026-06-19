import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getUsers,
  addUser,
  getPosts,
  addPost,
  updatePost,
  deletePost,
  getSession,
  setSession,
  clearSession,
} from './storage.js';

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getUsers', () => {
    it('returns an empty array when no users exist in localStorage', () => {
      const users = getUsers();
      expect(users).toEqual([]);
    });

    it('returns parsed users array from localStorage', () => {
      const mockUsers = [
        { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' },
        { id: 'u2', displayName: 'Bob', username: 'bob', password: 'pass', role: 'user', createdAt: '2024-02-01T00:00:00.000Z' },
      ];
      localStorage.setItem('writespace_users', JSON.stringify(mockUsers));

      const users = getUsers();
      expect(users).toEqual(mockUsers);
      expect(users).toHaveLength(2);
    });

    it('returns an empty array when localStorage contains invalid JSON', () => {
      localStorage.setItem('writespace_users', 'not-valid-json');
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const users = getUsers();
      expect(users).toEqual([]);

      warnSpy.mockRestore();
    });

    it('returns an empty array when localStorage contains a non-array value', () => {
      localStorage.setItem('writespace_users', JSON.stringify({ not: 'an array' }));

      const users = getUsers();
      expect(users).toEqual([]);
    });
  });

  describe('addUser', () => {
    it('adds a user to an empty users list', () => {
      const user = { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
      addUser(user);

      const stored = JSON.parse(localStorage.getItem('writespace_users'));
      expect(stored).toEqual([user]);
    });

    it('appends a user to an existing users list', () => {
      const user1 = { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
      const user2 = { id: 'u2', displayName: 'Bob', username: 'bob', password: 'pass', role: 'user', createdAt: '2024-02-01T00:00:00.000Z' };
      localStorage.setItem('writespace_users', JSON.stringify([user1]));

      addUser(user2);

      const stored = JSON.parse(localStorage.getItem('writespace_users'));
      expect(stored).toEqual([user1, user2]);
      expect(stored).toHaveLength(2);
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      addUser({ id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' });

      expect(warnSpy).toHaveBeenCalled();

      setItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('getPosts', () => {
    it('returns an empty array when no posts exist in localStorage', () => {
      const posts = getPosts();
      expect(posts).toEqual([]);
    });

    it('returns parsed posts array from localStorage', () => {
      const mockPosts = [
        { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' },
        { id: 'p2', title: 'Post 2', content: 'Content 2', createdAt: '2024-02-01T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(mockPosts));

      const posts = getPosts();
      expect(posts).toEqual(mockPosts);
      expect(posts).toHaveLength(2);
    });

    it('returns an empty array when localStorage contains invalid JSON', () => {
      localStorage.setItem('writespace_posts', 'bad-json');
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const posts = getPosts();
      expect(posts).toEqual([]);

      warnSpy.mockRestore();
    });

    it('returns an empty array when localStorage contains a non-array value', () => {
      localStorage.setItem('writespace_posts', JSON.stringify('a string'));

      const posts = getPosts();
      expect(posts).toEqual([]);
    });
  });

  describe('addPost', () => {
    it('adds a post to an empty posts list', () => {
      const post = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      addPost(post);

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([post]);
    });

    it('appends a post to an existing posts list', () => {
      const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', createdAt: '2024-02-01T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1]));

      addPost(post2);

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([post1, post2]);
      expect(stored).toHaveLength(2);
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      addPost({ id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' });

      expect(warnSpy).toHaveBeenCalled();

      setItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('updatePost', () => {
    it('updates an existing post by id', () => {
      const post1 = { id: 'p1', title: 'Original Title', content: 'Original Content', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', createdAt: '2024-02-01T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1, post2]));

      updatePost({ id: 'p1', title: 'Updated Title', content: 'Updated Content' });

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored[0].title).toBe('Updated Title');
      expect(stored[0].content).toBe('Updated Content');
      expect(stored[0].authorId).toBe('u1');
      expect(stored[0].authorName).toBe('Alice');
      expect(stored[1]).toEqual(post2);
    });

    it('does not modify posts when the id does not exist', () => {
      const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1]));

      updatePost({ id: 'nonexistent', title: 'New Title' });

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([post1]);
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      updatePost({ id: 'p1', title: 'Updated' });

      expect(warnSpy).toHaveBeenCalled();

      getItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('deletePost', () => {
    it('deletes a post by id', () => {
      const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      const post2 = { id: 'p2', title: 'Post 2', content: 'Content 2', createdAt: '2024-02-01T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1, post2]));

      deletePost('p1');

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([post2]);
      expect(stored).toHaveLength(1);
    });

    it('does not modify posts when the id does not exist', () => {
      const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1]));

      deletePost('nonexistent');

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([post1]);
    });

    it('results in an empty array when deleting the only post', () => {
      const post1 = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      localStorage.setItem('writespace_posts', JSON.stringify([post1]));

      deletePost('p1');

      const stored = JSON.parse(localStorage.getItem('writespace_posts'));
      expect(stored).toEqual([]);
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      deletePost('p1');

      expect(warnSpy).toHaveBeenCalled();

      getItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('getSession', () => {
    it('returns null when no session exists in localStorage', () => {
      const session = getSession();
      expect(session).toBeNull();
    });

    it('returns parsed session object from localStorage', () => {
      const mockSession = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
      localStorage.setItem('writespace_session', JSON.stringify(mockSession));

      const session = getSession();
      expect(session).toEqual(mockSession);
    });

    it('returns null when localStorage contains invalid JSON', () => {
      localStorage.setItem('writespace_session', 'invalid-json');
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const session = getSession();
      expect(session).toBeNull();

      warnSpy.mockRestore();
    });
  });

  describe('setSession', () => {
    it('stores a session object in localStorage', () => {
      const mockSession = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
      setSession(mockSession);

      const stored = JSON.parse(localStorage.getItem('writespace_session'));
      expect(stored).toEqual(mockSession);
    });

    it('overwrites an existing session', () => {
      const session1 = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
      const session2 = { userId: 'u2', username: 'bob', displayName: 'Bob', role: 'admin' };
      setSession(session1);
      setSession(session2);

      const stored = JSON.parse(localStorage.getItem('writespace_session'));
      expect(stored).toEqual(session2);
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      setSession({ userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' });

      expect(warnSpy).toHaveBeenCalled();

      setItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('clearSession', () => {
    it('removes the session from localStorage', () => {
      const mockSession = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
      localStorage.setItem('writespace_session', JSON.stringify(mockSession));

      clearSession();

      const stored = localStorage.getItem('writespace_session');
      expect(stored).toBeNull();
    });

    it('does not throw when no session exists', () => {
      expect(() => clearSession()).not.toThrow();
    });

    it('handles localStorage errors gracefully', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      clearSession();

      expect(warnSpy).toHaveBeenCalled();

      removeItemSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });

  describe('localStorage key usage', () => {
    it('uses writespace_users key for user operations', () => {
      const user = { id: 'u1', displayName: 'Alice', username: 'alice', password: 'pass', role: 'user', createdAt: '2024-01-01T00:00:00.000Z' };
      addUser(user);

      expect(localStorage.getItem('writespace_users')).not.toBeNull();
      expect(localStorage.getItem('writespace_posts')).toBeNull();
      expect(localStorage.getItem('writespace_session')).toBeNull();
    });

    it('uses writespace_posts key for post operations', () => {
      const post = { id: 'p1', title: 'Post 1', content: 'Content 1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      addPost(post);

      expect(localStorage.getItem('writespace_posts')).not.toBeNull();
      expect(localStorage.getItem('writespace_users')).toBeNull();
      expect(localStorage.getItem('writespace_session')).toBeNull();
    });

    it('uses writespace_session key for session operations', () => {
      const session = { userId: 'u1', username: 'alice', displayName: 'Alice', role: 'user' };
      setSession(session);

      expect(localStorage.getItem('writespace_session')).not.toBeNull();
      expect(localStorage.getItem('writespace_users')).toBeNull();
      expect(localStorage.getItem('writespace_posts')).toBeNull();
    });
  });

  describe('data integrity', () => {
    it('preserves all fields when adding and retrieving a user', () => {
      const user = {
        id: 'u1',
        displayName: 'Alice Wonderland',
        username: 'alice',
        password: 'securepass123',
        role: 'admin',
        createdAt: '2024-06-15T10:30:00.000Z',
      };
      addUser(user);

      const users = getUsers();
      expect(users[0]).toEqual(user);
      expect(users[0].id).toBe('u1');
      expect(users[0].displayName).toBe('Alice Wonderland');
      expect(users[0].username).toBe('alice');
      expect(users[0].password).toBe('securepass123');
      expect(users[0].role).toBe('admin');
      expect(users[0].createdAt).toBe('2024-06-15T10:30:00.000Z');
    });

    it('preserves all fields when adding and retrieving a post', () => {
      const post = {
        id: 'p1',
        title: 'My First Post',
        content: 'This is the content of my first post.',
        createdAt: '2024-06-15T10:30:00.000Z',
        authorId: 'u1',
        authorName: 'Alice',
      };
      addPost(post);

      const posts = getPosts();
      expect(posts[0]).toEqual(post);
    });

    it('preserves all fields when setting and retrieving a session', () => {
      const session = {
        userId: 'u1',
        username: 'alice',
        displayName: 'Alice Wonderland',
        role: 'admin',
      };
      setSession(session);

      const retrieved = getSession();
      expect(retrieved).toEqual(session);
    });

    it('maintains order when adding multiple posts', () => {
      const post1 = { id: 'p1', title: 'First', content: 'C1', createdAt: '2024-01-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      const post2 = { id: 'p2', title: 'Second', content: 'C2', createdAt: '2024-02-01T00:00:00.000Z', authorId: 'u1', authorName: 'Alice' };
      const post3 = { id: 'p3', title: 'Third', content: 'C3', createdAt: '2024-03-01T00:00:00.000Z', authorId: 'u2', authorName: 'Bob' };

      addPost(post1);
      addPost(post2);
      addPost(post3);

      const posts = getPosts();
      expect(posts).toHaveLength(3);
      expect(posts[0].id).toBe('p1');
      expect(posts[1].id).toBe('p2');
      expect(posts[2].id).toBe('p3');
    });
  });
});