# How to Run Your App

I have converted your system into both a **Progressive Web App (PWA)** and a **Desktop App**.

## 1. Run as a Desktop App (Recommended)
This requires [Node.js](https://nodejs.org/) to be installed.

1. Open a terminal in this folder.
2. Run: `npm install` (only needed once).
3. Run: `npm start`.
   - This will open your system in a standalone window, just like a real desktop program.

## 2. Install on Mobile (Android / iOS)
PWAs need to be served over a network, not just opened as a file.

1. **Host the files**: You can use a local server extension (like Live Server in VS Code) or host it on GitHub Pages/Netlify.
2. **On Android (Chrome)**:
   - Open the link.
   - Tap the menu (three dots) > **"Install App"** or **"Add to Home Screen"**.
3. **On iOS (Safari)**:
   - Open the link.
   - Tap the "Share" button (box with arrow).
   - Scroll down and tap **"Add to Home Screen"**.

## 3. Install on Desktop (Chrome/Edge)
You can also install it directly from your browser without Node.js.

1. Open `index.html` using a local server (e.g., Live Server).
2. Click the **Install icon** (monitor with a down arrow) in the right side of the address bar.
3. The app will install and appear in your Start Menu / Applications.
