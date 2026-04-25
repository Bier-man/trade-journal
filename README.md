# Trade Journal

A Windows desktop app for logging and reviewing your trades. Built with Electron, React, and SQLite — fully local, no cloud, no subscriptions.

---

## Download

**[→ Go to Releases](../../releases/latest)** and download `Trade-Journal-Setup-x.x.x.exe`

Run the installer and the app will add itself to your Start Menu and Desktop.

---

## Features

- **Journal Tab** — Log every trade: asset, buy/sell price, stop loss, proposed exit, position size, dates, notes, and photos
- **Overview Tab** — Live stats: win rate, avg gain/loss, YOY performance, best/worst trade
- **Profiles** — Multiple isolated profiles (separate SQLite DB per profile), switch from the top bar
- **Fully offline** — All data stored locally in `%AppData%\trade-journal`

---

## Building from Source

### Prerequisites

- [Node.js 20+](https://nodejs.org)
- Windows 10/11 x64
- Python 3 and Visual Studio Build Tools (required by `better-sqlite3`)
  - Quickest way: `npm install --global windows-build-tools` (run as Administrator)

### Steps

```bash
git clone https://github.com/YOUR_USERNAME/trade-journal.git
cd trade-journal
npm install
npm run dev        # dev mode with hot-reload
```

### Build the installer

```bash
npm run dist
```

The installer (`Trade Journal Setup x.x.x.exe`) will appear in the `dist/` folder.

---

## Tech Stack

| Layer | Library |
|---|---|
| Desktop shell | Electron |
| UI | React + TypeScript |
| Bundler | electron-vite |
| Styling | Tailwind CSS |
| Database | better-sqlite3 (SQLite) |
| App settings | electron-store |
| Installer | electron-builder (NSIS) |

---

## Data Location

All data is stored in your Windows user data directory:

```
%AppData%\trade-journal\
  profiles\          ← one .db file per profile
  photos\            ← copied trade screenshots
  config.json        ← active profile / profile list
```
