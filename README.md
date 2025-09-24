GreenPulse - Client-only bundle for Vercel deployment

This archive contains the client app in the 'client/' folder and a top-level package.json.

To deploy on Vercel:
1. Unzip and push the repository to GitHub.
2. Connect the repo to Vercel.
3. Vercel will run 'npm run build' which executes: vite build --root client --outDir dist
4. The output directory 'dist' will be served.

Notes:
- The API server (Express) is not included. Host APIs separately if needed.
- If Vercel build fails due to peer deps, use pnpm or set install command in Vercel to 'npm install --legacy-peer-deps'.
