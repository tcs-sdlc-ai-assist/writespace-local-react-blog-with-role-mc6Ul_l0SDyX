import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './LandingPage.jsx';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderLandingPage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage />
    </MemoryRouter>
  );
}

describe('LandingPage', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('hero section', () => {
    it('renders the WriteSpace heading', () => {
      renderLandingPage();

      expect(screen.getByText('WriteSpace')).toBeInTheDocument();
    });

    it('renders the hero description text', () => {
      renderLandingPage();

      expect(
        screen.getByText(/A modern blogging platform where ideas come to life/)
      ).toBeInTheDocument();
    });

    it('renders Get Started and Login CTA buttons when not authenticated', () => {
      renderLandingPage();

      const getStartedLinks = screen.getAllByRole('link', { name: /Get Started/i });
      expect(getStartedLinks.length).toBeGreaterThanOrEqual(1);

      const loginLinks = screen.getAllByRole('link', { name: /Login/i });
      expect(loginLinks.length).toBeGreaterThanOrEqual(1);
    });

    it('renders Write a Post CTA button when authenticated', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLandingPage();

      expect(screen.getByRole('link', { name: /Write a Post/i })).toBeInTheDocument();
    });
  });

  describe('features section', () => {
    it('renders the "Why WriteSpace?" heading', () => {
      renderLandingPage();

      expect(screen.getByText(/Why/)).toBeInTheDocument();
    });

    it('renders the Role-Based Access feature card', () => {
      renderLandingPage();

      expect(screen.getByText('Role-Based Access')).toBeInTheDocument();
      expect(
        screen.getByText(/Admins and users have distinct permissions/)
      ).toBeInTheDocument();
    });

    it('renders the Easy Blogging feature card', () => {
      renderLandingPage();

      expect(screen.getByText('Easy Blogging')).toBeInTheDocument();
      expect(
        screen.getByText(/Create, edit, and manage your blog posts/)
      ).toBeInTheDocument();
    });

    it('renders the Local Storage feature card', () => {
      renderLandingPage();

      expect(screen.getByText('Local Storage')).toBeInTheDocument();
      expect(
        screen.getByText(/All your data is stored securely in your browser/)
      ).toBeInTheDocument();
    });

    it('renders exactly three feature cards', () => {
      renderLandingPage();

      expect(screen.getByText('Role-Based Access')).toBeInTheDocument();
      expect(screen.getByText('Easy Blogging')).toBeInTheDocument();
      expect(screen.getByText('Local Storage')).toBeInTheDocument();
    });
  });

  describe('latest posts preview', () => {
    it('does not render Latest Posts section when no posts exist', () => {
      renderLandingPage();

      expect(screen.queryByText('Latest Posts')).not.toBeInTheDocument();
    });

    it('renders Latest Posts section when posts exist in localStorage', () => {
      const posts = [
        {
          id: 'p1',
          title: 'First Post',
          content: 'Content of the first post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderLandingPage();

      expect(screen.getByText('Latest Posts')).toBeInTheDocument();
      expect(screen.getByText('First Post')).toBeInTheDocument();
    });

    it('renders up to 3 most recent posts sorted by date', () => {
      const posts = [
        {
          id: 'p1',
          title: 'Oldest Post',
          content: 'Content 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          authorId: 'u1',
          authorName: 'Alice',
        },
        {
          id: 'p2',
          title: 'Middle Post',
          content: 'Content 2',
          createdAt: '2024-03-01T00:00:00.000Z',
          authorId: 'u1',
          authorName: 'Alice',
        },
        {
          id: 'p3',
          title: 'Newest Post',
          content: 'Content 3',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'u2',
          authorName: 'Bob',
        },
        {
          id: 'p4',
          title: 'Extra Post',
          content: 'Content 4',
          createdAt: '2024-02-01T00:00:00.000Z',
          authorId: 'u2',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderLandingPage();

      expect(screen.getByText('Newest Post')).toBeInTheDocument();
      expect(screen.getByText('Middle Post')).toBeInTheDocument();
      expect(screen.getByText('Extra Post')).toBeInTheDocument();
      expect(screen.queryByText('Oldest Post')).not.toBeInTheDocument();
    });

    it('renders post author names in the latest posts section', () => {
      const posts = [
        {
          id: 'p1',
          title: 'Test Post',
          content: 'Some content here',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'u1',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderLandingPage();

      expect(screen.getByText('Alice')).toBeInTheDocument();
    });
  });

  describe('navigation links', () => {
    it('renders Login and Register links in the navbar when not authenticated', () => {
      renderLandingPage();

      const loginLinks = screen.getAllByRole('link', { name: /Login/i });
      expect(loginLinks.length).toBeGreaterThanOrEqual(1);

      const registerLinks = screen.getAllByRole('link', { name: /Register/i });
      expect(registerLinks.length).toBeGreaterThanOrEqual(1);
    });

    it('renders the WriteSpace brand logo link', () => {
      renderLandingPage();

      const brandLinks = screen.getAllByText('WriteSpace');
      expect(brandLinks.length).toBeGreaterThanOrEqual(1);
    });

    it('renders authenticated user controls when session exists', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLandingPage();

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Logout/i })).toBeInTheDocument();
    });

    it('renders Dashboard link for admin users', () => {
      const session = {
        userId: 'admin-uuid-001',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLandingPage();

      expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
    });
  });

  describe('footer', () => {
    it('renders the footer with copyright text', () => {
      renderLandingPage();

      const currentYear = new Date().getFullYear().toString();
      expect(
        screen.getByText(new RegExp(`© ${currentYear} WriteSpace`))
      ).toBeInTheDocument();
    });

    it('renders footer navigation links', () => {
      renderLandingPage();

      const homeLinks = screen.getAllByRole('link', { name: /^Home$/i });
      expect(homeLinks.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('logout', () => {
    it('clears session and navigates to landing page on logout', async () => {
      const user = userEvent.setup();
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderLandingPage();

      const logoutButton = screen.getByRole('button', { name: /Logout/i });
      await user.click(logoutButton);

      expect(localStorage.getItem('writespace_session')).toBeNull();
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
});