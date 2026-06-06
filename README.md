# PartySnap 📸

A dead-simple web app for your party: guests scan a QR code, tap **"Take a photo"** (the phone camera opens right away), and the photo instantly lands in a **live gallery** that everyone can see. Videos work too. All files are saved **straight to your own PC** — unlimited (as much as your disk holds), free, no cloud account needed.

<p align="center">
  <img src="docs/preview.svg" alt="PartySnap UI preview" width="320">
</p>

Stack: Next.js (App Router) · TypeScript · Tailwind CSS · local folder storage.

---

## How it works

1. You start the app on your PC.
2. You start **ngrok** → you get a public internet address that points to your PC.
3. You turn that address into a **QR code** and put it on the tables.
4. Guests scan, take photos, everything lands in the `uploads/` folder on your PC.

> Your PC must stay on during the party (disable sleep/standby).

---

## 1. One-time setup

Requirement: [Node.js](https://nodejs.org) (version 18 or newer) installed.

```bash
# enter the project folder
cd partysnap

# install dependencies
npm install

# build the app
npm run build
```

> On macOS you can also just **double-click `START-HERE.command`** — it installs, starts the app, and opens the ngrok tunnel for you.

---

## 2. Start the app (on party day)

```bash
npm start
```

Now running locally at **http://localhost:3000**.
Photos are saved in the **`uploads/`** folder in the project directory.

> Want to store them elsewhere (e.g. on your Desktop)? Create a `.env.local`
> file with `UPLOAD_DIR=/Users/yourname/Desktop/PartySnap` (see `.env.example`).

---

## 3. Make it reachable from anywhere with ngrok

So guests can also upload over mobile data (not just your Wi-Fi), you need a public address. ngrok does exactly that.

```bash
# install once (Mac)
brew install ngrok

# create a free ngrok account at ngrok.com, copy your authtoken and set it once:
ngrok config add-authtoken YOUR_TOKEN

# start the tunnel (while the app runs via "npm start"):
ngrok http 3000
```

ngrok then prints a line like:

```
Forwarding   https://abc123.ngrok-free.app -> http://localhost:3000
```

The **`https://...ngrok-free.app` address** is your party URL. 🎉
(Keep the ngrok window open for as long as the party runs.)

> No ngrok? Account-free alternative: Cloudflare Tunnel –
> `brew install cloudflared` then `cloudflared tunnel --url http://localhost:3000`.
> Gives you a `https://….trycloudflare.com` address.

---

## 4. Turn the ngrok address into a QR code

Fastest, straight from the terminal:

```bash
# creates party-qr.png from your ngrok URL
npx qrcode "https://abc123.ngrok-free.app" -o party-qr.png
```

Or online: open [qrcode-monkey.com](https://www.qrcode-monkey.com), paste the ngrok URL, download the PNG.

Print the QR code large, put it on the tables — done.

---

## 5. After the party

All photos & videos sit in the **`uploads/`** folder (or under your `UPLOAD_DIR`). Just open the folder and back it up. Stop ngrok with `Ctrl + C` and the site is offline again.

---

## Project structure

```
app/
  layout.tsx                 root layout, dark theme
  page.tsx                   home page "/"
  globals.css                Tailwind
  api/
    upload/route.ts          accepts files, writes them to disk
    photos/route.ts          lists all uploads for the gallery
    file/[name]/route.ts     serves a single photo/video (with video streaming)
components/
  PartyClient.tsx            camera button, upload + progress, live gallery, full view
lib/
  storage.ts                 upload folder + file-type detection
uploads/                     where photos & videos land
.env.example                 optional settings (storage path, max size)
```

## Good to know

- The **camera button** opens the camera directly on a phone (`capture`); the second button lets you pick from the gallery including videos.
- **Live gallery**: refreshes automatically every 5 seconds for everyone. Tap to open the full view; videos are playable.
- **Allowed**: images and videos only. Default max size 512 MB per file (configurable via `MAX_FILE_BYTES` in `.env.local`).
- **No sign-in**, no personal data is stored. The page is set to `noindex`.
- This gallery is **visible to everyone** — that's intentional, so everyone can see the party photos.

## License

[MIT](LICENSE)
