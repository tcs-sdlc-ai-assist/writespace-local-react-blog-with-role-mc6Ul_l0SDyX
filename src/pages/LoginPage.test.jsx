import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage.jsx';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <LoginPage />
    </MemoryRouter>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('form rendering', () => {
    it('renders the Welcome Back heading', () => {
      renderLoginPage();

      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    });

    it('renders the username input field', () => {
      renderLoginPage();

      expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
    });

    it('renders the password input field', () => {
      renderLoginPage();

      expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    });

    it('renders the Sign In button', () => {
      renderLoginPage();

      expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    });

    it('renders a link to the register page', () => {
      renderLoginPage();

      expect(screen.getByRole('link', { name: /Register/i })).toBeInTheDocument();
    });

    it('renders the WriteSpace brand text', () => {
      renderLoginPage();

      const brandElements = screen.getAllByText('WriteSpace');
      expect(brandElements.length).toBeGreaterThanOrEqual(1);
    });

    it('renders the description text mentioning WriteSpace', () => {
      renderLoginPage();

      expect(screen.getByText(/Sign in to your/)).toBeInTheDocument();
    });
  });

  describe('successful login', () => {
    it('redirects admin user to /admin on successful login', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'admin');
      await user.type(passwordInput, 'admin123');
      await user.click(submitButton);

      expect(mockNavigate).toHaveBeenCalledWith('/admin', { replace: true });
    });

    it('stores session in localStorage on successful admin login', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'admin');
      await user.type(passwordInput, 'admin123');
      await user.click(submitButton);

      const session = JSON.parse(localStorage.getItem('writespace_session'));
      expect(session).not.toBeNull();
      expect(session.userId).toBe('admin-uuid-001');
      expect(session.role).toBe('admin');
    });

    it('redirects regular user to /blogs on successful login', async () => {
      const user = userEvent.setup();

      const testUser = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([testUser]));

      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'alice');
      await user.type(passwordInput, 'alicepass');
      await user.click(submitButton);

      expect(mockNavigate).toHaveBeenCalledWith('/blogs', { replace: true });
    });

    it('stores session in localStorage on successful regular user login', async () => {
      const user = userEvent.setup();

      const testUser = {
        id: 'user-uuid-100',
        displayName: 'Alice',
        username: 'alice',
        password: 'alicepass',
        role: 'user',
        createdAt: '2024-06-01T00:00:00.000Z',
      };
      localStorage.setItem('writespace_users', JSON.stringify([testUser]));

      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'alice');
      await user.type(passwordInput, 'alicepass');
      await user.click(submitButton);

      const session = JSON.parse(localStorage.getItem('writespace_session'));
      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-uuid-100');
      expect(session.role).toBe('user');
    });
  });

  describe('failed login', () => {
    it('displays error message when username does not exist', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'nonexistent');
      await user.type(passwordInput, 'somepassword');
      await user.click(submitButton);

      expect(screen.getByText('Invalid username or password.')).toBeInTheDocument();
    });

    it('displays error message when password is incorrect', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'admin');
      await user.type(passwordInput, 'wrongpassword');
      await user.click(submitButton);

      expect(screen.getByText('Invalid username or password.')).toBeInTheDocument();
    });

    it('does not navigate when login fails', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'nonexistent');
      await user.type(passwordInput, 'wrongpassword');
      await user.click(submitButton);

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('does not store session in localStorage when login fails', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'nonexistent');
      await user.type(passwordInput, 'wrongpassword');
      await user.click(submitButton);

      expect(localStorage.getItem('writespace_session')).toBeNull();
    });

    it('clears previous error message on new submission attempt', async () => {
      const user = userEvent.setup();
      renderLoginPage();

      const usernameInput = screen.getByLabelText(/Username/i);
      const passwordInput = screen.getByLabelText(/Password/i);
      const submitButton = screen.getByRole('button', { name: /Sign In/i });

      await user.type(usernameInput, 'wrong');
      await user.type(passwordInput, 'wrong');
      await user.click(submitButton);

      expect(screen.getByText('Invalid username or password.')).toBeInTheDocument();

      await user.clear(usernameInput);
      await user.clear(passwordInput);
      await user.type(usernameInput, 'admin');
      await user.type(passwordInput, 'admin123');
      await user.click(submitButton);

      expect(screen.queryByText('Invalid username or password.')).not.toBeInTheDocument();
    });
  });

  describe('already authenticated redirect', () => {
    it('redirects admin user to /admin when already authenticated', () => {
      const session = {
        userId: 'admin-uuid-001',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLoginPage();

      expect(mockNavigate).toHaveBeenCalledWith('/admin', { replace: true });
    });

    it('redirects regular user to /blogs when already authenticated', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLoginPage();

      expect(mockNavigate).toHaveBeenCalledWith('/blogs', { replace: true });
    });
  });

  describe('navigation links', () => {
    it('renders the Register link pointing to /register', () => {
      renderLoginPage();

      const registerLink = screen.getByRole('link', { name: /Register/i });
      expect(registerLink).toHaveAttribute('href', '/register');
    });

    it('renders the PublicNavbar with Login and Register links when not authenticated', () => {
      renderLoginPage();

      const loginLinks = screen.getAllByRole('link', { name: /Login/i });
      expect(loginLinks.length).toBeGreaterThanOrEqual(1);
    });
  });
});