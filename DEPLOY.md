# Deploy Space Shooter

## Option 1: Vercel (fastest)
1. `npm run deploy:vercel`
2. Follow the CLI prompts (team/project/linking).

## Option 2: Netlify
1. `npm run deploy:netlify`
2. Follow the CLI prompts (site creation/linking).

## If this folder is not a git repo yet
1. `git init`
2. `git add .`
3. `git commit -m "Initial commit"`
4. Create a remote repo and push:
   - `git remote add origin <your-repo-url>`
   - `git push -u origin main`

After that, you can also connect the repo directly in Vercel/Netlify UI for automatic deploys on each push.
