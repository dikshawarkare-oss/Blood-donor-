# LifeLink — Blood Donor Registry (No Firebase)

A front-end academic project built with HTML, CSS and vanilla JavaScript. It includes:
- Login and user/donor registration
- Donor search by blood group and city
- Blood request form
- Emergency guidance page
- Admin dashboard
- Logout

## Run locally
1. Extract the ZIP file.
2. Open the `blood-donor-registry` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Register a donor account and search for that donor.
5. Demo admin login:
   - Email: `admin@lifelink.demo`
   - Password: `Admin123`

## Publish on GitHub
1. Sign in to GitHub and create a new **public** repository, for example `blood-donor-registry`.
2. Open the repository and choose **Add file → Upload files**.
3. Extract this ZIP first, then upload `index.html`, `style.css`, `app.js`, and `README.md` (or drag the extracted project files into the upload area).
4. Select **Commit changes**.
5. To publish it as a website, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. Wait for the Pages URL to appear.

## Important limitations
- This is a browser-only demonstration. It uses `localStorage`; records stay in the same browser/device and are not shared with other users.
- It is not a production-ready donor platform. There is no real backend, database, secure authentication, role protection, verification, or notifications.
- Demo passwords are stored in plain text in the browser. Do not use real passwords or real patient/donor personal information.
- The admin credentials are visible in `app.js` and are only for demonstration.
- Do not rely on this website for real emergencies. Contact a hospital or licensed blood bank immediately.
- Donor eligibility and blood matching must be confirmed by qualified medical professionals.
