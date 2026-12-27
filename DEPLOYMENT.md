# Render backend and cPanel frontend deployment

## Render backend

1. Create a Render Web Service from this repository.
2. Set the repository directory/root to `backend` if Render does not use `render.yaml`.
3. Use `npm install` as the build command and `npm start` as the start command.
4. Add these environment variables:
   - `MONGODB_URI`: MongoDB Atlas connection string.
   - `FRONTEND_URL`: exact cPanel origin, for example `https://www.example.com`. Multiple origins may be comma-separated.
   - `JWT_SECRET`: a long random secret.
   - Cloudinary variables when uploads are used.
5. Deploy and confirm `https://YOUR-SERVICE.onrender.com/api` responds.

Render can also detect [render.yaml](render.yaml) at repository root.

## cPanel frontend

1. In `frontend`, create `.env.production` from `.env.example`.
2. Set `VITE_API_URL=https://YOUR-SERVICE.onrender.com/api`.
3. Run `npm install && npm run build`.
4. Upload the contents of `frontend/dist` to the cPanel document root (or the target addon/subdomain directory).
5. Ensure `.htaccess` is uploaded. cPanel may hide dotfiles, so enable "Show Hidden Files".

If the frontend is installed in a subdirectory, set Vite's `base` accordingly and use the matching RewriteBase/path in `.htaccess`.

