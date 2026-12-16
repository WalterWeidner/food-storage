# Food Storage client

React + TypeScript + Vite, packaged with Capacitor. These instructions cover
installation and development on a physical iPhone using Xcode; they do not
publish the app to the App Store.

## Initial setup

Use the Node version in the repository's `.nvmrc`. Install dependencies from the
**repository root**, which manages the npm workspaces:

```bash
npm install
cd client
```

**All remaining commands run from `client/`**, including commands in a second terminal.

For Google Sheets authentication, create `.env.local`:

```dotenv
VITE_GOOGLE_CLIENT_ID=YOUR_WEB_CLIENT_ID.apps.googleusercontent.com
VITE_GOOGLE_IOS_CLIENT_ID=YOUR_IOS_CLIENT_ID.apps.googleusercontent.com
```

Client IDs are public configuration. Never put client secrets or tokens in
`VITE_*` variables: Vite includes their values in the client bundle. Restart Vite
after changing this file, or rebuild when using bundled assets. The iOS client
must match the bundle ID, and its reversed client ID must be registered in
Xcode under **App target → Info → URL Types → URL Schemes**. Browser sign-in uses
the web client; the installed iOS app uses native sign-in.

## Prepare an iPhone

1. Install Xcode and add your Apple account in its settings.
2. Connect the unlocked iPhone by USB and accept **Trust This Computer** if prompted.
3. Open **Xcode → Window → Devices and Simulators**, select the phone, and let
   preparation finish.
4. Enable **Settings → Privacy & Security → Developer Mode** on the phone. Follow
   the restart and confirmation prompts if required.
5. Run `npm run ios:open`. In **App target → Signing & Capabilities**, select your
   development team and enable automatic signing. Keep the bundle identifier
   consistent with your iOS Google OAuth client.
6. Select the iPhone as Xcode's run destination. If prompted, trust the developer
   profile on the phone under **Settings → General → VPN & Device Management**.

After pairing, Xcode can deploy wirelessly when both devices are reachable on the
same network. Confirm the phone remains available in Xcode after unplugging USB.
Free Apple Personal Team development provisioning typically expires after seven
days, requiring another build/install.

## Install a bundled build (no development server)

```bash
npm run build
npm run ios:deploy
```

In Xcode, select your iPhone and press **Run (⌘R)** to build and install the app.

- `npm run build` type-checks the client and writes production assets to `dist/`.
- `npm run ios:deploy` runs `ios:sync`, then `ios:open` if sync succeeds.
- `npm run ios:sync` copies assets and Capacitor configuration into the native project
  and updates native plugin dependencies.
- `env -u CAP_DEV_SERVER_URL` ensures that sync omits the development server URL,
  even if the variable was exported in your terminal.

To run the steps separately, use `npm run ios:sync` and `npm run ios:open`.
`ios:deploy` does not build the web assets; run `npm run build` first.

The installed app now loads its bundled assets. You can stop Vite and disconnect
from the Mac. Google authentication, Sheets requests, and product lookups still
need internet access.

Repeat the build, sync, and Xcode Run steps to install updated bundled code.
**Do not use `npm run dev:device` for this workflow**: it enables live reload.

## Develop on a device with live reload

Connect the Mac and iPhone to the same local network. In one terminal:

```bash
npm run dev -- --port 5173 --strictPort
```

Vite is already configured with `host: '0.0.0.0'`, allowing connections from other
devices. `--strictPort` prevents it from silently selecting another port if 5173
is occupied.

On a fresh checkout, run `npm run build` once before syncing to create `dist/`.
Then, in a second terminal:

```bash
npm run dev:device
npm run ios:open
```

Select the iPhone and press **Run (⌘R)** in Xcode. Keep Vite running. React and CSS
edits now reload from the Mac without rebuilding the native app.

The `dev:device` script already runs:

```bash
CAP_DEV_SERVER_URL="http://$(ipconfig getifaddr en0):5173" npx cap sync ios
```

It obtains the Mac's IPv4 address on `en0`, sets the development URL, and syncs iOS.
It does **not** start Vite or install the app on the phone. No additional sync is
needed afterward. A plain sync without the environment variable removes that URL.
Use only `ios:open` after `dev:device`; `ios:sync` and `ios:deploy` intentionally
remove the development URL for bundled builds.

### Different interface or port

`en0` is not guaranteed to be the active interface on every Mac. Check with:

```bash
networksetup -listallhardwareports
ipconfig getifaddr en0
```

If needed, replace `en0` below with your active interface and use Vite's actual port:

```bash
CAP_DEV_SERVER_URL="http://$(ipconfig getifaddr en0):5173" npx cap sync ios
```

Sync and Run from Xcode again if the Mac's address or server port changes.

## Switching modes and updating plugins

`CAP_DEV_SERVER_URL` is read during sync, not when the installed app starts.
The resulting configuration stays in the native project until the next sync,
and in the installed app until you rebuild and install it.

- **Bundled → live reload:** start Vite, run `npm run dev:device`, then Run from Xcode.
- **Live reload → bundled:** run `npm run build`, then
  `npm run ios:deploy`, then Run from Xcode.
- **Add or update a native plugin:** sync using the command for your intended mode,
  then rebuild and Run from Xcode. Vite reload cannot install native code.

## Troubleshooting device connections

For **WebView failed provisional navigation**, check the URL after `Loading app
at ...` in Xcode. If it points to your Mac, Vite must be running. Open that exact
URL in the phone's Safari to test connectivity independently of Capacitor.

Check the Mac's current address and listener:

```bash
ipconfig getifaddr en0
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

Compare loopback and LAN access, replacing `YOUR_MAC_IP` with the current address:

```bash
curl --noproxy '*' -v http://127.0.0.1:5173/
curl --noproxy '*' -v http://YOUR_MAC_IP:5173/
```

`--noproxy '*'` bypasses curl's proxy configuration; `-v` shows connection and HTTP
details. If localhost works but the LAN address fails on the Mac itself, check
macOS local-network permissions and network filtering before changing app code.

During this project's development, LAN requests returned **Empty reply from
server** even though localhost worked and Vite was listening on all interfaces.
Toggling the terminal app's permission under **System Settings → Privacy & Security
→ Local Network**, fully quitting the terminal app, and restarting Vite resolved
it. This occurred with iTerm as well as earlier symptoms in Cursor; it was not
established to be a Cursor bug.

If the LAN URL works on the Mac but not the phone, check that both devices are on
the same network, that neither is isolated on guest Wi-Fi, and whether a VPN or
firewall is filtering traffic. Allow local-network access for the installed app
on the iPhone if prompted.
