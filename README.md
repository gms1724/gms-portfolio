# GMS Robotics World — upgraded edition

An interactive, holographic 3D portfolio built around a humanoid guide, a spiral of mission nodes and a futuristic AR briefing display.

## Start exploring
Open `index.html` in a recent desktop or mobile browser (WebGL required). No build step or server is needed — the folder is fully static.

On load you see a short boot sequence and a roughly 3-second entrance spin: the podium, humanoid host, project spiral, and the nearby displays turn together while the showroom stations stay anchored to the floor, then settle. After that:

- **Click the humanoid** (or **Open profile**) to meet the portfolio host and open the profile briefing. The original robot model animates at its shoulders, elbows, wrist and finger joints. The original hands and arm rig are preserved. Longer lower legs follow the source thigh contours and sample the original finish at the seam. Both feet rest on the podium.
- **Click a project node** to see the humanoid tap its icon and open its holographic briefing. Use **Previous / Next** to read it, or choose **Project control → View briefing** to open it from the project list. With reduced motion enabled, the briefing opens without the full tap animation.
- Click **View Demo** in the briefing to move to that project's 3D workcell on the shared showroom floor. All 11 demos are supported. Pause, step, reset, orbit or zoom as before. **Back to briefing** returns to the same page without replaying the tap.
- On the showroom overview, **UR5e drawing** focuses the white canvas and **ABB & AMR** focuses the logistics lane. The UR5e traces the podium guide with a pen. The IRB 2400 puts cartons on a pallet; the AMR carries it to the stack bay and lowers it onto its supports. **Wide view** from a project demo shows the surrounding floor.
- The floor also features two walking **Unitree Go2s** and three walking **Open Duck Mini v2** robots. The latter are the Apache-licensed community model, not the Pollen Robotics Microduck showcased by NVIDIA. These are offline, illustrative gaits. See the included asset licenses and credits.
- Project workcells remain interactive reconstructions. They do not use original project CAD or connect to real hardware. The project details include design references. Non-project portfolio sections retain the AR briefing; system reduced-motion preferences still apply.
- As the showroom opens, the project spiral makes one smooth turn and GMS says, “Welcome to GMS World of Robotics. Would you like my assistance?” If the browser blocks autoplay, click **Play welcome** once. Reduced motion skips the turn.
- Choose **Answer by voice**, allow microphone access if prompted, and say “yes.” Or choose **Yes, use mic** to enter hands-free mode right away. Once accepted, GMS listens again after each reply; there is no need to tap the mic for each question. The mic pauses during replies to avoid hearing the assistant herself. There is no listening before consent. Use **Stop mic** (also available from briefings and demos), say “stop listening,” close the assistant, or switch away from the tab to end the session.
- Try a simple “Hi,” “How are you?”, “I like this,” or “Thanks.” For a demo, try “Show me the palletizing project,” then “Could you show me the demo?” or “Back to the showroom.” Interim text shows what the recognizer is hearing. For the improved mic path, use Chrome, verify the intended input device, and open the portfolio on HTTPS or localhost if a local file cannot access the mic. Supported Chromium recognizes a processed track with automatic gain control, echo cancellation, noise suppression, and an adaptive, peak-limited boost. **Quiet voice** is the default in **Mic sensitivity**. Use **Standard** in a noisy room. The mic meter shows live input when the processing path is active. If it never moves, check that Chrome is using the intended microphone. Other compatible browsers may use direct input without the boost or meter. Recognition can use your browser’s speech service; this portfolio does not save audio, and **Type instead** is always available.
- The buffered greeting, common answers, and project overviews use the same soft female voice. Less common or edited answers use the browser’s available voices, with captions as fallback. This is a portfolio guide, not a general-purpose assistant. The humanoid takes short planted steps on the podium while speaking, returns to center afterward, and remains steady during fingertip contact. Reduced motion disables pacing.
- Drag to orbit, scroll to zoom, or use the navigation buttons and monument labels. Overlapping project labels are hidden at the current camera angle; **Project control** lists every project (Experience, Education, Skills, Achievements, Certifications, Patent, Resume, Contact).
- **Project control** lists every mission with filters, a **View briefing** button and code view/copy/download.
- **Settings & Admin** (gear button in the top-right controls) opens the owner command deck.

For a hosted site, upload the complete folder to any static web host. `index.html` is the entry point. Some browser features (microphone, clipboard, fullscreen) depend on browser support and permissions; microphone access normally requires HTTPS or localhost. On slower devices, try the world's Quality control.

For a local microphone test, from the unzipped folder run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://localhost:8000/` in Chrome.

## Admin / editing content
Click **⚙ Settings & Admin** in the top-right controls (or open `index.html#admin`).

- **Default login:** username `admin`, password `gms2026`. Change it under **Settings → Admin credentials**.
- **Projects tab:** edit any existing project (title, category, demo type, model type, technologies, tagline, summary, description, highlights, specs, outcome, language, code snippet, code file), add new projects, delete projects, and reorder them.
- **Profile tab:** edit name, role, availability, summary, focus areas, languages, and the home/assistant description.
- **Sections tab:** manage Experience, Education, Skills, Achievements, Certifications, Patent, Resume and Contact entries. Changes appear live on the 3D monuments, tiles and AR briefings.
- **Settings tab:** toggle the boot sequence, the intro spiral spin and speech; change the admin username/password.
- **Backup tab:** export all content as a JSON file, import a previously exported JSON file, or reset everything to the built-in defaults.

### How persistence works (and its limits)
This is a static, client-side site with **no backend**. All edits are saved in the browser's `localStorage` under the key `gms.robotics.world.v2`, and the admin login session is kept in `sessionStorage`. Consequences:

- Edits are only visible in the browser and profile where they were made. Clearing site data, using a different browser/device, or opening the site on another computer will show the built-in defaults (or the hosted overlay below).
- **Optional hosted overlay:** on an `http(s)` host, **Backup → Export JSON** can be saved as `site-content.json` next to `index.html`. First-time visitors (no local data yet) automatically load that file, so edits can be published to everyone through static hosting. The file is ignored on `file://` and for visitors who already have local data; exported files never contain the admin password. Importing a backup keeps the current browser's login.
- The admin login is **local-only**, not real security. The password is stored as a non-cryptographic hash and the check runs in the browser, so it can be bypassed by anyone with access to the device/source. Do not rely on it to protect sensitive data on a shared or public computer.

## Source files
- `index.html`: the complete 3D world, UI, boot/intro sequence, holographic AR display and the inline application logic (including the `GMSCore` store API).
- `admin.js` / `admin.css`: the Settings & Admin overlay (login, dashboard, forms, toasts).
- `mission-control.js` / `mission-control.css`: the Project Control deck (filters, detail view, code actions) driven by live data.
- `missions-data.js`: default mission descriptions, demo metadata and on-screen example snippets.
- `code/`: downloadable example snippets referenced by projects. When changing a snippet, update both the file and its corresponding entry.

The project examples are newly written illustrations derived from the supplied portfolio descriptions, not the original project or employer source code. They are not validated production or safety code. Do not run them on real equipment without independent engineering and safety validation. Review personal details, employment dates, patent information, contact details and rights to original embedded assets before publishing.

- `project-demo.js`: shared standalone workflow viewer and component illustrations for the documented projects.

- `showroom-floor.css`: responsive floor workcell controls.
- `ur5e-mesh-data.js` and `floor-abb2400.js`: offline visual assets. Licenses and source links are included in the notice files.
