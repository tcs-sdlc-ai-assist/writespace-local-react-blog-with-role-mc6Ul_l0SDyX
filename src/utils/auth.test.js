import { describe, it, expect, beforeEach, vi } from 'vitest';
import { login, logout, register, isAdmin, isOwner } from './auth.js';
import { getSession, getUsers } from './storage.js';

describe('auth utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('login', () => {
    it('returns a session object when logging in with the hard-coded admin credentials', () => {
      const session = login('admin', 'admin123');

      expect(session).not.toBeNull();
      expect(session.userId).toBe('admin-uuid-001');
      expect(session.username).toBe('admin');
      expect(session.displayName).toBe('Admin');
      expect(session.role).toBe('admin');
    });

    it('stores the session in localStorage when logging in as admin', () => {
      login('admin', 'admin123');

      const stored = getSession();
      expect(stored).not.toBeNull();
      expect(stored.userId).toBe('admin-uuid-001');
      expect(stored.role).toBe('admin');
    });

    it('returns a session object when logging in with a valid localStorage user', () => {
      const user = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([user]));

      const session = login('alice', 'alicepass');

      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-uuid-100');
      expect(session.username).toBe('alice');
      expect(session.displayName).toBe('Alice');
      expect(session.role).toBe('user');
    });

    it('stores the session in localStorage when logging in as a regular user', () => {
      const user = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([user]));

      login('alice', 'alicepass');

      const stored = getSession();
      expect(stored).not.toBeNull();
      expect(stored.userId).toBe('user-uuid-100');
    });

    it('returns null when the username does not exist', () => {
      const session = login('nonexistent', 'password');
      expect(session).toBeNull();
    });

    it('returns null when the password is incorrect for admin', () => {
      const session = login('admin', 'wrongpassword');
      expect(session).toBeNull();
    });

    it('returns null when the password is incorrect for a regular user', () => {
      const user = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([user]));

      const session = login('alice', 'wrongpassword');
      expect(session).toBeNull();
    });

    it('returns null when username is empty', () => {
      const session = login('', 'password');
      expect(session).toBeNull();
    });

    it('returns null when password is empty', () => {
      const session = login('admin', '');
      expect(session).toBeNull();
    });

    it('returns null when both username and password are empty', () => {
      const session = login('', '');
      expect(session).toBeNull();
    });

    it('returns null when username is undefined', () => {
      const session = login(undefined, 'password');
      expect(session).toBeNull();
    });

    it('returns null when password is undefined', () => {
      const session = login('admin', undefined);
      expect(session).toBeNull();
    });

    it('does not store a session when login fails', () => {
      login('nonexistent', 'password');

      const stored = getSession();
      expect(stored).toBeNull();
    });
  });

  describe('logout', () => {
    it('clears the session from localStorage', () => {
      login('admin', 'admin123');
      expect(getSession()).not.toBeNull();

      logout();

      expect(getSession()).toBeNull();
    });

    it('does not throw when no session exists', () => {
      expect(() => logout()).not.toThrow();
    });
  });

  describe('register', () => {
    it('creates a new user and returns a session object', () => {
      const session = register('Bob Smith', 'bob', 'bobpass');

      expect(session).not.toBeNull();
      expect(session.username).toBe('bob');
      expect(session.displayName).toBe('Bob Smith');
      expect(session.role).toBe('user');
      expect(session.userId).toBeDefined();
    });

    it('stores the new user in localStorage', () => {
      register('Bob Smith', 'bob', 'bobpass');

      const users = getUsers();
      expect(users).toHaveLength(1);
      expect(users[0].username).toBe('bob');
      expect(users[0].displayName).toBe('Bob Smith');
      expect(users[0].password).toBe('bobpass');
      expect(users[0].role).toBe('user');
      expect(users[0].createdAt).toBeDefined();
      expect(users[0].id).toBeDefined();
    });

    it('stores the session in localStorage after registration', () => {
      register('Bob Smith', 'bob', 'bobpass');

      const stored = getSession();
      expect(stored).not.toBeNull();
      expect(stored.username).toBe('bob');
      expect(stored.displayName).toBe('Bob Smith');
    });

    it('returns null when the username is the hard-coded admin username', () => {
      const session = register('Fake Admin', 'admin', 'password');
      expect(session).toBeNull();
    });

    it('returns null when the username already exists in localStorage', () => {
      const existingUser = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([existingUser]));

      const session = register('Alice Clone', 'alice', 'newpass');
      expect(session).toBeNull();
    });

    it('does not add a duplicate user to localStorage when username exists', () => {
      const existingUser = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([existingUser]));

      register('Alice Clone', 'alice', 'newpass');

      const users = getUsers();
      expect(users).toHaveLength(1);
      expect(users[0].displayName).toBe('Alice');
    });

    it('returns null when displayName is empty', () => {
      const session = register('', 'bob', 'bobpass');
      expect(session).toBeNull();
    });

    it('returns null when username is empty', () => {
      const session = register('Bob', '', 'bobpass');
      expect(session).toBeNull();
    });

    it('returns null when password is empty', () => {
      const session = register('Bob', 'bob', '');
      expect(session).toBeNull();
    });

    it('returns null when displayName is undefined', () => {
      const session = register(undefined, 'bob', 'bobpass');
      expect(session).toBeNull();
    });

    it('returns null when username is undefined', () => {
      const session = register('Bob', undefined, 'bobpass');
      expect(session).toBeNull();
    });

    it('returns null when password is undefined', () => {
      const session = register('Bob', 'bob', undefined);
      expect(session).toBeNull();
    });

    it('assigns the role of user to newly registered accounts', () => {
      const session = register('Charlie', 'charlie', 'charliepass');

      expect(session.role).toBe('user');

      const users = getUsers();
      expect(users[0].role).toBe('user');
    });

    it('allows registering multiple unique users', () => {
      register('Bob', 'bob', 'bobpass');
      register('Charlie', 'charlie', 'charliepass');

      const users = getUsers();
      expect(users).toHaveLength(2);
      expect(users[0].username).toBe('bob');
      expect(users[1].username).toBe('charlie');
    });
  });

  describe('isAdmin', () => {
    it('returns true when the session role is admin', () => {
      const session = { userId: 'admin-uuid-001', username: 'admin', displayName: 'Admin', role: 'admin' };
      expect(isAdmin(session)).toBe(true);
    });

    it('returns false when the session role is user', () => {
      const session = { userId: 'user-uuid-100', username: 'alice', displayName: 'Alice', role: 'user' };
      expect(isAdmin(session)).toBe(false);
    });

    it('returns false when the session is null', () => {
      expect(isAdmin(null)).toBe(false);
    });

    it('returns false when the session is undefined', () => {
      expect(isAdmin(undefined)).toBe(false);
    });

    it('returns false when the session has no role property', () => {
      const session = { userId: 'user-uuid-100', username: 'alice', displayName: 'Alice' };
      expect(isAdmin(session)).toBe(false);
    });
  });

  describe('isOwner', () => {
    it('returns true when the session userId matches the authorId', () => {
      const session = { userId: 'user-uuid-100', username: 'alice', displayName: 'Alice', role: 'user' };
      expect(isOwner(session, 'user-uuid-100')).toBe(true);
    });

    it('returns true when the session role is admin regardless of authorId', () => {
      const session = { userId: 'admin-uuid-001', username: 'admin', displayName: 'Admin', role: 'admin' };
      expect(isOwner(session, 'user-uuid-100')).toBe(true);
    });

    it('returns false when the session userId does not match the authorId and role is not admin', () => {
      const session = { userId: 'user-uuid-200', username: 'bob', displayName: 'Bob', role: 'user' };
      expect(isOwner(session, 'user-uuid-100')).toBe(false);
    });

    it('returns false when the session is null', () => {
      expect(isOwner(null, 'user-uuid-100')).toBe(false);
    });

    it('returns false when the session is undefined', () => {
      expect(isOwner(undefined, 'user-uuid-100')).toBe(false);
    });

    it('returns true when admin session checks ownership of any post', () => {
      const session = { userId: 'admin-uuid-001', username: 'admin', displayName: 'Admin', role: 'admin' };
      expect(isOwner(session, 'some-random-author-id')).toBe(true);
    });
  });
});