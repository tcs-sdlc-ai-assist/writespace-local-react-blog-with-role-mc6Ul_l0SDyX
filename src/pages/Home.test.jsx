import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Home } from './Home.jsx';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/blogs']}>
      <Home />
    </MemoryRouter>
  );
}

describe('Home', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('authentication', () => {
    it('renders nothing when no session exists', () => {
      const { container } = renderHome();
      expect(container.innerHTML).toBe('');
    });

    it('renders the page when a valid session exists', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByText('All Posts')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('renders "No posts yet" message when no posts exist', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByText('No posts yet')).toBeInTheDocument();
    });

    it('renders "Be the first to share" description in empty state', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(
        screen.getByText(/Be the first to share your thoughts/)
      ).toBeInTheDocument();
    });

    it('renders "Write Your First Post" CTA button in empty state', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(
        screen.getByRole('link', { name: /Write Your First Post/i })
      ).toBeInTheDocument();
    });

    it('links "Write Your First Post" to /create', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      const link = screen.getByRole('link', { name: /Write Your First Post/i });
      expect(link).toHaveAttribute('href', '/create');
    });
  });

  describe('blog list rendering', () => {
    it('renders blog post titles when posts exist', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'First Post',
          content: 'Content of the first post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
        {
          id: 'p2',
          title: 'Second Post',
          content: 'Content of the second post',
          createdAt: '2024-06-02T00:00:00.000Z',
          authorId: 'user-uuid-200',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      expect(screen.getByText('First Post')).toBeInTheDocument();
      expect(screen.getByText('Second Post')).toBeInTheDocument();
    });

    it('renders author names for each post', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'First Post',
          content: 'Content of the first post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-200',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('does not render empty state when posts exist', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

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

      renderHome();

      expect(screen.queryByText('No posts yet')).not.toBeInTheDocument();
    });

    it('renders content excerpts for posts', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'First Post',
          content: 'Short content',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      expect(screen.getByText('Short content')).toBeInTheDocument();
    });
  });

  describe('sort order', () => {
    it('renders posts sorted newest first', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'Oldest Post',
          content: 'Content 1',
          createdAt: '2024-01-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
        {
          id: 'p2',
          title: 'Middle Post',
          content: 'Content 2',
          createdAt: '2024-03-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
        {
          id: 'p3',
          title: 'Newest Post',
          content: 'Content 3',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const postTitles = screen.getAllByRole('link').filter((link) => {
        return link.getAttribute('href')?.startsWith('/blog/');
      });

      expect(postTitles[0]).toHaveTextContent('Newest Post');
      expect(postTitles[1]).toHaveTextContent('Middle Post');
      expect(postTitles[2]).toHaveTextContent('Oldest Post');
    });
  });

  describe('edit icon visibility', () => {
    it('shows edit icon on posts authored by the current user', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'My Post',
          content: 'Content of my post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const editLink = screen.getByTitle('Edit post');
      expect(editLink).toBeInTheDocument();
      expect(editLink).toHaveAttribute('href', '/edit/p1');
    });

    it('does not show edit icon on posts authored by other users for regular user', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'Other Post',
          content: 'Content of other post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-200',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      expect(screen.queryByTitle('Edit post')).not.toBeInTheDocument();
    });

    it('shows edit icon on all posts for admin users', () => {
      const session = {
        userId: 'admin-uuid-001',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'User Post',
          content: 'Content of user post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-200',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const editLink = screen.getByTitle('Edit post');
      expect(editLink).toBeInTheDocument();
      expect(editLink).toHaveAttribute('href', '/edit/p1');
    });

    it('shows edit icons only on own posts when multiple posts exist for regular user', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'My Post',
          content: 'Content of my post',
          createdAt: '2024-06-02T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
        {
          id: 'p2',
          title: 'Other Post',
          content: 'Content of other post',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-200',
          authorName: 'Bob',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const editLinks = screen.getAllByTitle('Edit post');
      expect(editLinks).toHaveLength(1);
      expect(editLinks[0]).toHaveAttribute('href', '/edit/p1');
    });
  });

  describe('responsive grid layout', () => {
    it('renders posts in a grid container', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'Post 1',
          content: 'Content 1',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
        {
          id: 'p2',
          title: 'Post 2',
          content: 'Content 2',
          createdAt: '2024-06-02T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const postElements = screen.getByText('Post 1').closest('div[class*="grid"]');
      expect(postElements).not.toBeNull();
      expect(postElements.className).toContain('grid');
      expect(postElements.className).toContain('sm:grid-cols-2');
      expect(postElements.className).toContain('lg:grid-cols-3');
    });
  });

  describe('page header', () => {
    it('renders the "All Posts" heading', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByText('All Posts')).toBeInTheDocument();
    });

    it('renders the description text', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(
        screen.getByText(/Browse the latest blog posts from the community/)
      ).toBeInTheDocument();
    });
  });

  describe('navbar', () => {
    it('renders the Navbar with user display name', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    it('renders the Logout button', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByRole('button', { name: /Logout/i })).toBeInTheDocument();
    });

    it('renders admin navigation links for admin users', () => {
      const session = {
        userId: 'admin-uuid-001',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.getByRole('link', { name: /Admin Dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Manage Users/i })).toBeInTheDocument();
    });

    it('does not render admin navigation links for regular users', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      renderHome();

      expect(screen.queryByRole('link', { name: /Admin Dashboard/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Manage Users/i })).not.toBeInTheDocument();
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

      renderHome();

      const logoutButton = screen.getByRole('button', { name: /Logout/i });
      await user.click(logoutButton);

      expect(localStorage.getItem('writespace_session')).toBeNull();
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  describe('post links', () => {
    it('renders post titles as links to /blog/:id', () => {
      const session = {
        userId: 'user-uuid-100',
        username: 'alice',
        displayName: 'Alice',
        role: 'user',
      };
      localStorage.setItem('writespace_session', JSON.stringify(session));

      const posts = [
        {
          id: 'p1',
          title: 'Test Post',
          content: 'Some content here',
          createdAt: '2024-06-01T00:00:00.000Z',
          authorId: 'user-uuid-100',
          authorName: 'Alice',
        },
      ];
      localStorage.setItem('writespace_posts', JSON.stringify(posts));

      renderHome();

      const postLink = screen.getByRole('link', { name: 'Test Post' });
      expect(postLink).toHaveAttribute('href', '/blog/p1');
    });
  });
});