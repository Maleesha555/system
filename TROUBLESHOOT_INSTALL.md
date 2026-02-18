# Why is the "Install" button not showing?

Browsers intentionally block the "Install" feature if you just open the file directly (e.g., double-clicking `index.html`). 

**To see the install button, the app must be served over a Local Server.**

### Solution 1: Use VS Code "Live Server" (Recommended)
1. **Open Visual Studio Code**.
2. Go to the **Extensions** tab (square icon on the left) and search for **"Live Server"**.
3. Install the one by *Ritwick Dey*.
4. Open your `index.html` file.
5. Right-click anywhere in the code and select **"Open with Live Server"**.
6. The app will open in your browser, and the "Install App" button should now appear in the sidebar or address bar.

### Solution 2: Use Python (If you have it installed)
1. Open a terminal in this folder.
2. Run: `python -m http.server`
3. Open your browser and go to: `http://localhost:8000`

### Solution 3: Use the Desktop Version (Node.js)
If you don't want to deal with servers:
1. Run `npm start` in the terminal to launch the standalone desktop app window directly.
