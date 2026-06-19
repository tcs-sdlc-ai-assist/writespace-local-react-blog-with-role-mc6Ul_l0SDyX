# Deployment Guide

This guide covers deploying WriteSpace to [Vercel](https://vercel.com). Since the application uses localStorage for all data persistence, no external database or backend services are required.

## Prerequisites

- A [GitHub](https://github.com) account with the WriteSpace repository pushed
- A [Vercel](https://vercel.com) account (free tier is sufficient)

## Deploying to Vercel

### Step 1: Connect Your GitHub Repository

1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New…"** → **"Project"**.
3. Select **"Import Git Repository"** and authorize Vercel to access your GitHub account if prompted.
4. Find and select the `writespace-blog` repository from the list.
5. Click **"Import"**.

### Step 2: Configure Build Settings

Vercel will auto-detect the Vite framework. Verify the following settings before deploying:

| Setting              | Value            |
| -------------------- | ---------------- |
| **Framework Preset** | Vite             |
| **Build Command**    | `npm run build`  |
| **Output Directory** | `dist`           |
| **Install Command**  | `npm install`    |
| **Node.js Version**  | 18.x or later    |

These values match the scripts defined in `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest"
  }
}
```

### Step 3: Environment Variables

WriteSpace does **not** require any environment variables. All data is stored in the browser's localStorage. No API keys, database URLs, or server-side secrets are needed.

You can skip the "Environment Variables" section in the Vercel project settings entirely.

### Step 4: Deploy

1. Click **"Deploy"**.
2. Vercel will install dependencies, run `npm run build`, and deploy the contents of the `dist` directory.
3. Once the build completes, Vercel will provide a production URL (e.g., `https://writespace-blog.vercel.app`).

## SPA Rewrite Configuration

WriteSpace is a single-page application (SPA) using React Router for client-side routing. The repository includes a `vercel.json` file that configures Vercel to serve `index.html` for all routes:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This file is located at the project root and is automatically picked up by Vercel during deployment. It ensures that direct URL access to any route (e.g., `/blogs`, `/admin`, `/blog/some-id`) serves the React application instead of returning a 404 error.

**Do not remove or modify `vercel.json`** unless you are changing the routing strategy.

## Verifying the Deployment

After deployment, verify the following:

1. **Landing page** — Visit the root URL (`/`). You should see the hero section, feature cards, and footer.
2. **Login** — Navigate to `/login` and sign in with the default admin credentials (`admin` / `admin123`).
3. **Direct URL access** — Open a new browser tab and navigate directly to `/blogs` or `/admin`. The page should load correctly without a 404 error (this confirms the SPA rewrite is working).
4. **Create a post** — Navigate to `/create`, write a test post, and publish it. The post should appear on the `/blogs` page.
5. **Refresh on nested routes** — While on `/blogs` or `/blog/:id`, press the browser refresh button. The page should reload correctly.

## Redeployments

Vercel automatically redeploys your application when you push changes to the connected GitHub branch (typically `main`). You can also trigger a manual redeployment from the Vercel dashboard:

1. Go to your project in the Vercel Dashboard.
2. Click the **"Deployments"** tab.
3. Click the three-dot menu on the latest deployment and select **"Redeploy"**.

## Custom Domain (Optional)

To use a custom domain:

1. Go to your project settings in the Vercel Dashboard.
2. Click **"Domains"**.
3. Add your custom domain and follow the DNS configuration instructions provided by Vercel.

## Troubleshooting

### 404 errors on direct URL access

**Symptom:** Navigating directly to `/blogs`, `/admin`, or any non-root route returns a 404 page.

**Cause:** The SPA rewrite is not being applied.

**Solution:**
- Verify that `vercel.json` exists at the project root (not inside `src/` or any subdirectory).
- Verify the file contains the rewrite rule shown above.
- Redeploy the project after making changes.

### Blank page after deployment

**Symptom:** The deployed site shows a blank white page with no content.

**Cause:** The build may have failed silently, or the `dist` directory is misconfigured.

**Solution:**
- Check the Vercel build logs for errors by clicking on the deployment in the Vercel Dashboard.
- Verify the **Output Directory** is set to `dist` in the project settings.
- Run `npm run build` locally to confirm the build succeeds without errors.
- Ensure `index.html` at the project root contains `<script type="module" src="/src/main.jsx"></script>`.

### localStorage data not persisting across deployments

**Expected behavior:** localStorage data is stored in the user's browser and is independent of deployments. Redeploying the application does not affect any data stored in localStorage.

**Note:** If users clear their browser data or switch browsers, all posts, users, and sessions will be lost. This is by design — WriteSpace uses localStorage as its sole data store.

### Build fails with Node.js version errors

**Symptom:** The build fails with errors related to unsupported syntax or missing APIs.

**Solution:**
- In the Vercel project settings, go to **"Settings"** → **"General"** → **"Node.js Version"**.
- Select **18.x** or later.
- Redeploy the project.

## Project Structure Reference

The following files are relevant to the deployment configuration:

```
writespace-blog/
├── vercel.json          # Vercel SPA rewrite rules
├── vite.config.js       # Vite build configuration (output to dist/)
├── package.json         # Build scripts and dependencies
├── index.html           # Entry HTML file
└── dist/                # Build output (generated by npm run build)
```