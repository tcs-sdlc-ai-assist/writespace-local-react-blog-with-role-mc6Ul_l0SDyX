# Changelog

All notable changes to the WriteSpace project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-06-15

### Added

- **Public Landing Page** — Hero section with gradient background, feature cards highlighting Role-Based Access, Easy Blogging, and Local Storage, latest posts preview (up to 3 most recent), and footer with navigation links.
- **Authentication** — Login and registration pages with form validation, inline error messages, and session management via localStorage (`writespace_session`).
- **Default Admin Account** — Hard-coded admin credentials (`admin` / `admin123`) available without registration, defined in `src/utils/auth.js`.
- **Role-Based Routing** — `ProtectedRoute` component guards authenticated routes; supports optional `role` prop to restrict access to admin-only pages. Unauthenticated users redirected to `/login`, unauthorized users redirected to `/blogs`.
- **Blog CRUD Operations** — Create new posts at `/create`, edit existing posts at `/edit/:id`, read full posts at `/blog/:id`, and delete posts with confirmation dialog. Posts stored in localStorage under `writespace_posts`.
- **Blog List Page** — Authenticated users can browse all posts at `/blogs` in a responsive grid layout (1 column mobile, 2 columns tablet, 3 columns desktop), sorted newest first.
- **Blog Post Cards** — `BlogCard` component displays title, content excerpt (100 characters), formatted date, author avatar, author name, and accent border color cycling. Edit icon shown based on ownership rules.
- **Ownership Rules** — Regular users can edit and delete their own posts only. Admin users can edit and delete all posts.
- **Admin Dashboard** — Admin-only page at `/admin` with gradient welcome banner, four stat cards (Total Posts, Total Users, Admins, Users), quick-action buttons (Write New Post, Manage Users), and recent posts list with inline edit/delete controls.
- **User Management** — Admin-only page at `/admin/users` with a create user form (Display Name, Username, Password, Role) and a list of all users. Admins can delete users except the hard-coded admin account and their own account.
- **Avatar System** — `Avatar` component renders role-based avatars: crown emoji (👑) with accent background for admins, book emoji (📖) with primary background for regular users.
- **Navigation Bars** — `PublicNavbar` for guest users with Login and Register links; `Navbar` for authenticated users with role-aware links (Blogs, Write, Admin Dashboard, Manage Users), user avatar with display name, and Logout button.
- **Stat Cards** — Reusable `StatCard` component for the admin dashboard with configurable title, value, icon, and color theme (primary, accent, success, warning, error, secondary).
- **User Row Component** — `UserRow` component for user management displaying avatar, display name, username, role badge, join date, and delete button with disabled states for protected accounts.
- **Character Limits** — Blog post title limited to 200 characters, content limited to 5,000 characters, with live character counters on the write/edit form.
- **localStorage Persistence** — All application data (users, posts, sessions) persisted in browser localStorage with graceful error handling for read/write failures.
- **Responsive Design** — Mobile-first layout using Tailwind CSS responsive utilities (`sm:`, `md:`, `lg:`, `xl:`) across all pages and components.
- **Custom Tailwind Theme** — Extended color palette (primary, secondary, accent, success, warning, error), custom font families (Inter, Merriweather, Fira Code), and custom max-width values (prose, content, wide).
- **Vercel Deployment** — `vercel.json` configuration with SPA rewrites for client-side routing support.
- **Unit Tests** — Test suites for storage utilities (`storage.test.js`), authentication utilities (`auth.test.js`), Home page (`Home.test.jsx`), Landing page (`LandingPage.test.jsx`), and Login page (`LoginPage.test.jsx`) using Vitest and Testing Library.

### Technical Details

- Built with React 18, React Router v6, and Vite 5.
- Styled with Tailwind CSS 3 using PostCSS and Autoprefixer.
- Tested with Vitest 2 and Testing Library (React, user-event, jest-dom).
- PropTypes used for component prop validation throughout the codebase.
- JSDoc comments on all utility functions and component definitions.