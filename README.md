# Janazah Alerts

**Live app: https://janazah-alerts-hackathon.web.app**

Janazah Alerts helps Muslims in the UK find janazah (Islamic funeral prayer) services near them, in time to attend. Mosques post a janazah with the bare details; anyone can see the ones coming up near their postcode, get directions and share them. No account is needed to look.

## Who it's for, and why

Attending a janazah is a communal duty, but news of one usually travels by WhatsApp forwards and word of mouth, often too late or never reaching people a few streets away. Janazah Alerts gives mosques one simple place to post, and gives everyone else one place to check what's happening near them today.

- **The public:** open the link, enter a postcode, see upcoming janazahs within 10 miles (or 5, 25, 50), soonest first, with Directions and Share.
- **Mosques:** create an account, request access, and once approved post a janazah in under a minute. It appears for everyone straight away.
- **Admins:** approve or reject mosque requests.

It is UK only: postcodes are UK postcodes and every time is shown and entered in UK time, wherever you open it.

## For judges: try it in 3 minutes

Everything works in a browser, on a phone or a laptop. All demo data is invented and marked "(demo)".

1. **As the public:** open the [live app](https://janazah-alerts-hackathon.web.app). When asked for a postcode, type any UK postcode, or just its first half (or tap **E1 (East London)**). The demo data covers the whole UK, so every postcode has a janazah within 10 miles. Home shows the next janazahs near you; the **Janazahs** tab lists them all, with **Near me / All** and search by name, mosque, town or postcode (try "Manchester"). Open one for the full details, **Directions** and **Share**.
2. **As an admin:** tap **Mosque sign in** (on Home, or Settings ⚙), then **Fill in the judge login**, then **Sign in**:

   | Email | Password |
   |---|---|
   | `judge@janazahalerts.test` | `JudgeDemo2026` |

   You land on **Requests**: approve or reject the pending demo mosques.
3. **As a mosque posting:** from Requests tap **Post a janazah**, fill it in and post. Open the app in a second window: it appears there live, without refreshing. You can delete your own post from its page.
4. **The full mosque journey (optional):** sign out (Settings), choose **Create account** with any email, fill in the request form, then sign back in as the judge and approve it. The new account can now post.

| | | | |
|---|---|---|---|
| ![Postcode](docs/screenshots/01-postcode-popup.png) | ![Home](docs/screenshots/02-home.png) | ![All janazahs](docs/screenshots/04-janazahs-all.png) | ![Details](docs/screenshots/06-details.png) |
| ![Sign in](docs/screenshots/07-sign-in.png) | ![Requests](docs/screenshots/08-admin.png) | ![Post](docs/screenshots/09-post-form.png) | ![Search](docs/screenshots/05-search.png) |

## How it works

- **Expo (React Native) with Expo Router**, exported as a web app and hosted on **Firebase Hosting**. The same code runs in Expo Go on a phone.
- **Firebase Auth** (email and password) for mosque and admin accounts only; the public never signs in.
- **Cloud Firestore** holds janazahs and mosque requests, read live with snapshot listeners. [Security rules](firestore.rules) let anyone read janazahs, let only approved mosques or admins post (and only as themselves), and let only admins approve.
- **Near me without tracking:** when a janazah is posted, its postcode is turned into coordinates once with [postcodes.io](https://postcodes.io) (free UK postcode data). Your own postcode stays on your device and the distance filter runs there; no GPS.
- A janazah drops off the list an hour after its start time.

## Run it locally

```bash
npm install
cp .env.example .env          # fill in a Firebase web config
npm run emulators             # local Auth + Firestore (needs the Firebase CLI)
npm run seed                  # test accounts: admin@ / approved@ / pending@test.local, password "password123"
npm run web                   # or: npx expo start, then scan the QR code with Expo Go
```

Checks: `npx tsc --noEmit`, `npm run lint`, `npm run check` (UK time conversion).

Deploy and demo data (project owner): `npm run deploy` builds and deploys the web app; `npm run seed:prod` resets the judge account, demo mosques and demo janazahs with fresh upcoming times (re-run it if judges have cleared things out, or once the demo dates have passed). The UK-wide places come from `scripts/demo-places.json`, built by `node scripts/build-demo-places.mts` from postcodes.io.

## Tools used

Expo SDK 58, React Native, Expo Router, Firebase (Auth, Firestore, Hosting), postcodes.io, Excalidraw (wireframes). Built with help from AI: **Claude Code** wrote and reviewed much of the code from the owner's plan, wireframes and design decisions, with Orca to run several Claude agents in parallel. Every change was reviewed and committed in small steps.
