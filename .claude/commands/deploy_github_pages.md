# Deploy to GitHub Pages

Deploy the frontend of this project to GitHub Pages.

## Instructions

Follow these steps to deploy:

1. **Check prerequisites:**
   - Verify `gh` CLI is installed and authenticated (`gh auth status`)
   - Verify `git` is installed
   - Verify `npm` dependencies are installed

2. **Initialize Git repository (if needed):**
   - If `.git` folder doesn't exist, run `git init`
   - Create initial commit if no commits exist

3. **Create or verify GitHub repository:**
   - Check if remote `origin` exists
   - If not, create a new GitHub repo using `gh repo create <repo-name> --public --source=. --push`
   - Use the project folder name as the repo name

4. **Configure Vite for GitHub Pages:**
   - Update `vite.config.ts` to set `base` to `/<repo-name>/` for correct asset paths
   - This is required for GitHub Pages subdirectory hosting

5. **Build the project:**
   - Run `npm run build` (or `vite build` if running frontend only)
   - Verify the `build` folder is created

6. **Deploy using gh-pages:**
   - Install `gh-pages` package if not present: `npm install -D gh-pages`
   - Add deploy script to package.json: `"deploy": "gh-pages -d build"`
   - Run `npm run deploy`

7. **Enable GitHub Pages:**
   - Use `gh api` to enable Pages from `gh-pages` branch if needed
   - Or guide user to enable it in repository settings

8. **Provide the deployed URL:**
   - Format: `https://<username>.github.io/<repo-name>/`
   - Get username with `gh api user --jq .login`

## Important Notes

- GitHub Pages only hosts static files - the backend API will NOT be deployed
- The game will work in "offline mode" without authentication features
- Make sure to commit any pending changes before deploying
