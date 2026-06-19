# WriteSpace

A modern blogging platform built with React and Vite. Write, share, and manage blog content entirely from your browser using localStorage for persistence.

## Tech Stack

- **React 18** — UI library
- **React Router v6** — Client-side routing
- **Tailwind CSS 3** — Utility-first styling
- **Vite 5** — Build tool and dev server
- **Vitest** — Unit testing framework
- **Testing Library** — React component testing

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens the app at [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

Outputs production-ready files to the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Run Tests

```bash
npm test
```

## Features

- **Authentication** — Login and registration with session management via localStorage
- **Role-Based Access Control** — Admin and user roles with distinct permissions
- **Blog Management** — Create, read, edit, and delete blog posts
- **Admin Dashboard** — Overview stats, recent posts, and quick actions for admin users
- **User Management** — Admins can create and delete user accounts
- **Ownership Rules** — Users can edit/delete their own posts; admins can edit/delete all posts
- **Responsive Design** — Mobile-first layout with Tailwind CSS responsive utilities
- **Offline-Ready** — All data persisted in browser localStorage

## Default Admin Account

| Field    | Value      |
| -------- | ---------- |
| Username | `admin`    |
| Password | `admin123` |

## Route Map

| Path           | Component        | Access     | Description                        |
| -------------- | ---------------- | ---------- | ---------------------------------- |
| `/`            | LandingPage      | Public     | Hero, features, latest posts       |
| `/login`       | LoginPage        | Public     | User login form                    |
| `/register`    | RegisterPage     | Public     | User registration form             |
| `/blogs`       | Home             | Protected  | All blog posts grid                |
| `/create`      | WriteBlog        | Protected  | Create a new blog post             |
| `/edit/:id`    | WriteBlog        | Protected  | Edit an existing blog post         |
| `/blog/:id`    | ReadBlog         | Protected  | Read a single blog post            |
| `/admin`       | AdminDashboard   | Admin only | Dashboard with stats and actions   |
| `/admin/users` | UserManagement   | Admin only | Create and manage user accounts    |

## Folder Structure

```
writespace-blog/
├── index.html
├── package.json
├── vite.config.js
├── vitest.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── src/
│   ├── main.jsx                  # App entry point
│   ├── App.jsx                   # Router and route definitions
│   ├── index.css                 # Tailwind directives
│   ├── components/
│   │   ├── Avatar.jsx            # Role-based avatar display
│   │   ├── BlogCard.jsx          # Blog post card for list views
│   │   ├── Navbar.jsx            # Authenticated navigation bar
│   │   ├── ProtectedRoute.jsx    # Route guard for auth and roles
│   │   ├── PublicNavbar.jsx      # Public navigation bar
│   │   ├── StatCard.jsx          # Stat card for admin dashboard
│   │   └── UserRow.jsx           # User row for user management
│   ├── pages/
│   │   ├── AdminDashboard.jsx    # Admin dashboard page
│   │   ├── Home.jsx              # Blog list page
│   │   ├── LandingPage.jsx       # Public landing page
│   │   ├── LoginPage.jsx         # Login page
│   │   ├── ReadBlog.jsx          # Single blog reader page
│   │   ├── RegisterPage.jsx      # Registration page
│   │   ├── UserManagement.jsx    # Admin user management page
│   │   └── WriteBlog.jsx         # Blog create/edit page
│   └── utils/
│       ├── auth.js               # Authentication logic
│       └── storage.js            # localStorage CRUD operations
```

## localStorage Schema

All data is stored in the browser's localStorage under the following keys:

### `writespace_session`

Stores the current authenticated user's session.

```json
{
  "userId": "string",
  "username": "string",
  "displayName": "string",
  "role": "admin | user"
}
```

### `writespace_users`

Stores an array of registered user accounts.

```json
[
  {
    "id": "string (UUID)",
    "displayName": "string",
    "username": "string",
    "password": "string",
    "role": "admin | user",
    "createdAt": "ISO 8601 date string"
  }
]
```

### `writespace_posts`

Stores an array of blog posts.

```json
[
  {
    "id": "string (UUID)",
    "title": "string (max 200 chars)",
    "content": "string (max 5000 chars)",
    "createdAt": "ISO 8601 date string",
    "authorId": "string (UUID)",
    "authorName": "string"
  }
]
```

> **Note:** The hard-coded admin account (`admin` / `admin123`) is not stored in localStorage. It is defined in `src/utils/auth.js` and always available.

## Usage Guide

1. **Register** — Visit `/register` to create a new account with a display name, username, and password.
2. **Login** — Visit `/login` to sign in with your credentials or use the default admin account.
3. **Browse Posts** — After logging in, view all community posts at `/blogs`.
4. **Write a Post** — Click "Write" in the navigation bar or visit `/create` to publish a new blog post.
5. **Read a Post** — Click any post title to view the full content at `/blog/:id`.
6. **Edit a Post** — Click the pencil icon on your own posts (or any post if you are an admin) to edit.
7. **Delete a Post** — On the post reader page, click "Delete" to remove a post (with confirmation).
8. **Admin Dashboard** — Admin users can access `/admin` for platform stats and quick actions.
9. **Manage Users** — Admin users can create new accounts and delete existing users at `/admin/users`.

## Deployment

The project includes a `vercel.json` configuration for deployment on Vercel with SPA rewrites. To deploy:

1. Push the repository to GitHub
2. Import the project in Vercel
3. Vercel will auto-detect the Vite framework and configure the build

## License

Private