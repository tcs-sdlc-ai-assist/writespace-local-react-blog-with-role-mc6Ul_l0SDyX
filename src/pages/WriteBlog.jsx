import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { getSession, getPosts, addPost, updatePost } from '../utils/storage.js';
import { logout, isOwner } from '../utils/auth.js';

/**
 * Blog post creation and editing form page.
 * Create mode at '/create': generates UUID via crypto.randomUUID(), sets createdAt, authorId, authorName from session.
 * Edit mode at '/edit/:id': pre-fills form, enforces ownership (user can edit own only, admin can edit all), updates post.
 * Title (required, max 200 chars) and Content (required, max 5000 chars) fields with character counter.
 * Cancel button navigates back. Uses Navbar.
 * @returns {JSX.Element}
 */
export function WriteBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [session, setSessionState] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const TITLE_MAX = 200;
  const CONTENT_MAX = 5000;

  useEffect(() => {
    const currentSession = getSession();
    if (!currentSession) {
      navigate('/login', { replace: true });
      return;
    }
    setSessionState(currentSession);

    if (isEditMode) {
      const posts = getPosts();
      const post = posts.find((p) => p.id === id);

      if (!post) {
        setError('Post not found.');
        setLoading(false);
        return;
      }

      if (!isOwner(currentSession, post.authorId)) {
        navigate('/blogs', { replace: true });
        return;
      }

      setTitle(post.title);
      setContent(post.content);
    }

    setLoading(false);
  }, [id, isEditMode, navigate]);

  function handleLogout() {
    logout();
    setSessionState(null);
    navigate('/');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }

    if (trimmedTitle.length > TITLE_MAX) {
      setError(`Title must be ${TITLE_MAX} characters or less.`);
      return;
    }

    if (!trimmedContent) {
      setError('Content is required.');
      return;
    }

    if (trimmedContent.length > CONTENT_MAX) {
      setError(`Content must be ${CONTENT_MAX} characters or less.`);
      return;
    }

    if (isEditMode) {
      const posts = getPosts();
      const existingPost = posts.find((p) => p.id === id);

      if (!existingPost) {
        setError('Post not found.');
        return;
      }

      if (!isOwner(session, existingPost.authorId)) {
        setError('You do not have permission to edit this post.');
        return;
      }

      updatePost({
        ...existingPost,
        title: trimmedTitle,
        content: trimmedContent,
      });

      navigate(`/blog/${id}`, { replace: true });
    } else {
      const newPost = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        content: trimmedContent,
        createdAt: new Date().toISOString(),
        authorId: session.userId,
        authorName: session.displayName,
      };

      addPost(newPost);
      navigate('/blogs', { replace: true });
    }
  }

  function handleCancel() {
    navigate(-1);
  }

  if (!session || loading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navbar session={session} onLogout={handleLogout} />

      <main className="mx-auto max-w-content px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-800">
            {isEditMode ? 'Edit Post' : 'Write a New Post'}
          </h1>
          <p className="mt-2 text-sm text-secondary-500">
            {isEditMode
              ? 'Update your blog post below.'
              : 'Share your thoughts with the community.'}
          </p>
        </div>

        <div className="rounded-lg bg-white p-8 shadow-sm">
          {error && (
            <div className="mb-6 rounded-lg bg-error-50 px-4 py-3 text-sm font-medium text-error-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Title
                </label>
                <span className={`text-xs ${title.length > TITLE_MAX ? 'text-error-700' : 'text-secondary-400'}`}>
                  {title.length}/{TITLE_MAX}
                </span>
              </div>
              <input
                id="title"
                name="title"
                type="text"
                required
                maxLength={TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                placeholder="Enter your post title"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="content"
                  className="block text-sm font-medium text-secondary-700"
                >
                  Content
                </label>
                <span className={`text-xs ${content.length > CONTENT_MAX ? 'text-error-700' : 'text-secondary-400'}`}>
                  {content.length}/{CONTENT_MAX}
                </span>
              </div>
              <textarea
                id="content"
                name="content"
                required
                maxLength={CONTENT_MAX}
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-secondary-300 px-3 py-2 text-sm text-secondary-800 placeholder-secondary-400 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                placeholder="Write your blog post content here..."
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-secondary-600 transition-colors hover:bg-secondary-100 hover:text-secondary-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                {isEditMode ? 'Update Post' : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default WriteBlog;