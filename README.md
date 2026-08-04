# ntfy Sender

A simple, elegant web client for sending push notifications via [ntfy](https://ntfy.sh) — the open-source notification service.

![Material Design](https://img.shields.io/badge/Design-Material-6200ee)
![No Build Tools](https://img.shields.io/badge/Build-None%20Required-green)
![GitHub Pages Ready](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue)

## 🚀 Demo

**[Try it live →](https://lucasfm95.github.io/ntfy-sender/)**

## Features

- **Clean Material Design UI** — Built with Materialize CSS for a modern look and feel
- **Zero Dependencies** — Pure HTML, CSS, and Vanilla JavaScript (no build tools required)
- **Responsive Layout** — Works seamlessly on desktop and mobile devices
- **Real-time Validation** — Instant feedback on form inputs
- **Advanced Options** — Support for title, priority, tags/emojis, and click URLs
- **Toast Notifications** — Visual feedback for success and error states
- **Accessibility** — Keyboard navigation, focus states, and reduced motion support

## Quick Start

1. Clone or download this repository
2. Open `index.html` in your browser
3. Enter a topic name and message
4. Click "Send Notification"

That's it! No installation or build process required.

## Usage

### Required Fields

| Field | Description |
|-------|-------------|
| **Topic** | The channel name to publish notifications to (e.g., `my-alerts`) |
| **Message** | The notification body text |

### Advanced Options

Expand the "Advanced Options" section to access:

| Field | Description | ntfy Header |
|-------|-------------|-------------|
| **Title** | Notification title displayed prominently | `Title` |
| **Priority** | Urgency level (Max, High, Default, Low, Min) | `Priority` |
| **Tags / Emojis** | Comma-separated tags for emoji icons (e.g., `warning,skull`) | `Tags` |
| **Click URL** | URL to open when the notification is tapped | `Click` |

### Subscribing to Notifications

To receive the notifications you send:

1. Install the ntfy app on your device:
   - [Android (Google Play)](https://play.google.com/store/apps/details?id=io.heckel.ntfy)
   - [iOS (App Store)](https://apps.apple.com/app/ntfy/id1625396347)
   - [Web App](https://ntfy.sh/app)

2. Subscribe to your topic (the same name you use in the "Topic" field)

## Deployment

### GitHub Pages

1. Push this repository to GitHub
2. Go to **Settings** → **Pages**
3. Select your branch (usually `main`) and root folder (`/`)
4. Your app will be live at `https://<username>.github.io/<repo-name>/`

### Any Static Host

Simply upload the three files to any static hosting service:
- `index.html`
- `style.css`
- `script.js`

## Project Structure

```
ntfy-sender/
├── index.html    # Main HTML structure and form
├── style.css     # Custom styles and responsive design
├── script.js     # Application logic (API service + UI controller)
└── README.md     # This file
```

## Architecture

The JavaScript follows Clean Code principles with clear separation of concerns:

- **`NotificationService`** — Handles all ntfy API communication
- **`UIController`** — Manages DOM interactions and event handling
- **`CONFIG`** — Centralized configuration constants

## API Reference

This app uses the [ntfy REST API](https://docs.ntfy.sh/publish/):

```
POST https://ntfy.sh/<topic>
```

**Headers:**
- `Title` — Notification title
- `Priority` — `max`, `high`, `default`, `low`, or `min`
- `Tags` — Comma-separated emoji tags
- `Click` — URL to open on click

**Body:** Plain text message

## Browser Support

Works in all modern browsers:
- Chrome / Edge (Chromium)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome for Android)

## License

MIT License — feel free to use, modify, and distribute.

## Acknowledgments

- [ntfy](https://github.com/binwiederhier/ntfy) by Philipp Heckel — the amazing open-source notification service
- [Materialize CSS](https://materializecss.com/) — Material Design CSS framework
- [Google Fonts](https://fonts.google.com/) — Roboto font and Material Icons
