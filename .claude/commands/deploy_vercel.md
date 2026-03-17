# Deploy to Vercel

Deploy the current project to Vercel and return the deployment URL.

## Steps

1. Check if Vercel CLI is installed, if not install it globally
2. Build the frontend project using `npm run build`
3. Deploy to Vercel using `vercel --prod` (or `vercel` for preview)
4. Return the deployment URL to the user

## Command

```bash
# Build the project first
npm run build

# Deploy to Vercel (production)
vercel --prod
```

## Notes
- Requires Vercel account and authentication (`vercel login`)
- The build output is in the `/build` directory
- For preview deployments, use `vercel` without `--prod` flag
