# A Little World — Full Frontend Edition

A personalised, browser-based virtual gift adventure built with HTML, CSS, JavaScript and Phaser 3.

## What's included
- Personalised opening screen.
- Four explorable worlds: Flower Garden, Rainbow Falls, Whispering Forest and Memory Bridge.
- Keyboard and touch movement.
- Click/tap and proximity-based collectibles (12 total).
- Character dialogue and collectible journal.
- Golden ticket, animated envelope letter, photo album and final message.
- Creator Studio (`admin.html`) to edit names, dialogue, messages, scenes and photos.
- Save in browser and create a shareable configuration link.
- Responsive layout for phones, tablets and desktop.

## Run locally
Open the folder in VS Code and use Live Server, or open `index.html` in a modern browser. Phaser and fonts load from CDNs, so internet access is required for those assets.

## Personalise
Open `admin.html`, change the sender and recipient, edit dialogue and messages, add photos, then click **Save changes**. Use **Preview gift** to open the experience.

## Share
Use **Create share link** in Creator Studio. The configuration is encoded into the URL. Anyone with the link can see the personalised text and included photos. Avoid adding private or sensitive photos to a public share link.

## GitHub Pages deployment
1. Create a GitHub repository.
2. Upload all files and folders in this project.
3. Go to Settings → Pages.
4. Select Deploy from a branch, `main`, and `/ (root)`.
5. Save. Open the published URL and append `/admin.html` to access Creator Studio.

## Important limitations
This is a static, no-backend version. Creator Studio settings are stored in the current browser's local storage; the share URL carries a snapshot of settings. There is no real account authentication or private admin security. Do not treat `admin.html` as a protected admin panel. For secure multi-device editing, private photo storage and authenticated admin access, connect Firebase Authentication, Firestore and Firebase Storage in a later backend upgrade.

The current visual characters and environments are original emoji/shape-based placeholder art rendered by Phaser. Replace or enhance them with a consistent original sprite/illustration pack for a more polished game look. Ambient music toggle is a UI preference indicator; no music track is bundled.
