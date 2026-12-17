# Activity Planner: setup

Two parts. Part 1 puts the app on the web so your phone can install it (about 10 minutes).
Part 2 switches on automatic Google Drive backup (about 10 minutes). The app works after Part 1 even if you never do Part 2, it just saves on that one device.

Do this on your laptop, it is much easier than on the phone.

---

## Part 1. Put the app on GitHub Pages

1. Unzip `activity-planner.zip`. You should see `index.html`, `app.js`, `styles.css`, `config.js`, `sw.js`, `manifest.webmanifest`, three `.png` icons and this file.
2. On github.com, click **+** (top right), then **New repository**.
   - Name: `activity-planner`
   - Choose **Public** (free GitHub Pages needs this). Your activities are never stored in the repository, only the app code is.
   - Tick **Add a README file**, then **Create repository**.
3. In the new repository click **Add file**, then **Upload files**. Drag in **all the unzipped files** (not the zip itself). Click **Commit changes**.
4. Go to **Settings**, then **Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, Folder to **/ (root)**, then **Save**.
5. After about a minute, your app is live at
   `https://YOUR-GITHUB-USERNAME.github.io/activity-planner/`

### Install it on your phone
- **Android (Chrome):** open that link, tap the ⋮ menu, then **Install app** (or **Add to Home screen**). It opens full-screen with its own icon.
- **iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**.

### Bring your activities over from the Claude version
1. In the old Claude Activity Planner, open **Settings**, then **Export backup** and save the file.
2. In the new app, open **Settings**, then **Import backup** and pick that file.

---

## Part 2. Automatic Google Drive backup

You create a free "sign-in key" so the app can save to your own Drive. Nobody else gets access.

1. Go to https://console.cloud.google.com and sign in with the Google account whose Drive you want to use.
2. Click the project picker at the top, then **New project**. Name it `Activity Planner`, then **Create**, and make sure it is selected.
3. Open **APIs & Services**, then **Library**. Search for **Google Drive API** and click **Enable**.
4. Open **APIs & Services**, then **OAuth consent screen** (it may be called **Google Auth Platform**). Click **Get started** and fill in:
   - App name: `Activity Planner`
   - User support email: your email
   - Audience: **External**
   - Contact email: your email
   Accept the terms and **Create**.
5. In the left menu open **Audience**. Under **Test users**, click **Add users** and add your own Gmail address (add your husband's too if he will use the app later). Save.
6. In the left menu open **Data Access**, click **Add or remove scopes**, tick **`.../auth/drive.appdata`** (it says "See, create and delete its own configuration data in your Google Drive"), then **Update** and **Save**. If you can't find it, paste `https://www.googleapis.com/auth/drive.appdata` into the "manually add scopes" box.
7. In the left menu open **Clients**, then **Create client**.
   - Application type: **Web application**
   - Name: `Activity Planner web`
   - Under **Authorized JavaScript origins**, click **Add URI** and enter `https://YOUR-GITHUB-USERNAME.github.io` (no `/activity-planner` at the end and no trailing slash).
   - Click **Create** and copy the **Client ID**. It looks like `123456789-abc123.apps.googleusercontent.com`.
8. On GitHub, open `config.js` in your repository, click the pencil (edit) icon, paste the Client ID between the quotes, and **Commit changes**:
   ```js
   window.APP_CONFIG = {
     googleClientId: '123456789-abc123.apps.googleusercontent.com'
   };
   ```
9. Wait a minute, then open the app, close and reopen it once so it picks up the update, and go to **Settings**, then **Google Drive backup**, then **Connect Google Drive**.
   - Google will say "Google hasn't verified this app". That is expected for your own private app. Tap **Advanced**, then **Go to Activity Planner (unsafe)**, then **Continue**.
10. Repeat the **Connect Google Drive** step once on each device (phone and laptop). From then on they stay in step.

### Good to know
- The backup is one hidden file in your Drive's private app area. It does not show in your normal Drive file list.
- Changes back up a few seconds after you make them. The status at the top right shows **Backed up to Drive**.
- Google sign-in lasts about an hour. When you open the app it tries to sign in quietly. If Google asks for a tap, the top right shows **Tap to sign in to Drive**. Tap it once.
- Everything always saves on the device first, so the app works offline and syncs when you are back online.
- If two devices change the same activity, the most recent change wins.
- Updating the app later: upload the new files to GitHub the same way. The app updates the next time it is opened (you may need to open it twice).
