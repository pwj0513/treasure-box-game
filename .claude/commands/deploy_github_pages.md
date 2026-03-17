# Deploy to GitHub Pages

Deploy the frontend of this project to GitHub Pages using `git subtree` (more stable than gh-pages package).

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
   - Check if remote `origin` exists with `git remote -v`
   - If not, create a new GitHub repo using `gh repo create <repo-name> --public --source=. --push`
   - Use the project folder name as the repo name

4. **Configure Vite for GitHub Pages:**
   - Read `vite.config.ts` first
   - Update `vite.config.ts` to set `base` to `/<repo-name>/` for correct asset paths
   - This is required for GitHub Pages subdirectory hosting

5. **Commit configuration changes:**
   - Stage and commit the vite.config.ts change: `git add vite.config.ts && git commit -m "Configure base path for GitHub Pages"`
   - Push to remote: `git push origin master` (or main)

6. **Build the project:**
   - Run `npm run build` (frontend only) or check package.json for correct build command
   - Verify the `dist` or `build` output folder is created

7. **Deploy using git subtree:**
   - The build output folder must NOT be in .gitignore for subtree push to work
     - Temporarily remove it from .gitignore or use the force approach below
   - Use this command to deploy (replace `dist` with actual build folder name):
     ```bash
     git add dist -f && git commit -m "Deploy to GitHub Pages" && git subtree push --prefix dist origin gh-pages
     ```
   - If `gh-pages` branch already exists and has conflicts, force push with:
     ```bash
     git push origin `git subtree split --prefix dist master`:gh-pages --force
     ```
   - On Windows Git Bash, use this alternative for force push:
     ```bash
     git subtree split --prefix dist master -b gh-pages-split && git push origin gh-pages-split:gh-pages --force && git branch -D gh-pages-split
     ```

8. **Enable GitHub Pages:**
   - Use `gh api` to enable Pages from `gh-pages` branch:
     ```bash
     gh api repos/{owner}/{repo}/pages --method POST -f source[branch]=gh-pages -f source[path]=/ 2>/dev/null || \
     gh api repos/{owner}/{repo}/pages --method PUT -f source[branch]=gh-pages -f source[path]=/
     ```
   - Or guide user to enable it in repository Settings → Pages → Branch: gh-pages

9. **Provide the deployed URL:**
   - Format: `https://<username>.github.io/<repo-name>/`
   - Get username with `gh api user --jq .login`

## Important Notes

- GitHub Pages only hosts static files - the backend API will NOT be deployed
- The game will work in "offline mode" without authentication features
- Make sure to commit any pending changes before deploying
- `git subtree` is built into git — no extra npm packages needed
- After force-pushing, the old `gh-pages` branch history is replaced (this is intentional)
- The build folder is temporarily staged with `-f` (force) to bypass .gitignore
