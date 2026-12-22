/* ═══════════════════════════════════════════════════════════════════════
   GMS COMMAND DECK — local admin for GMS Robotics World
   ─────────────────────────────────────────────────────────────────────
   ⚠ Static single-folder site: there is no server here. "Login" and
   every edit are stored in this browser only (localStorage for content,
   sessionStorage for the admin session). This is a convenience lock for
   the site owner, NOT real security.
   ═══════════════════════════════════════════════════════════════════════ */
(() => {
  const core = window.GMSCore;
  if (!core) {
    console.warn("GMS admin: GMSCore is unavailable.");
    return;
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const splitComma = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  const splitLines = (s) => String(s || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const pad2 = (n) => String(n).padStart(2, "0");

  const CATEGORIES = [
    ["industrial", "Industrial"],
    ["simulation", "Simulation"],
    ["interaction", "Interaction / HRI"],
    ["vision", "Vision"],
    ["teleoperation", "Teleoperation"],
    ["uav", "UAV / Drone"],
    ["software", "Software / ROS"]
  ];
  const DEMOS = [
    ["holo", "holo — holographic schematic"],
    ["ur", "ur — Universal Robots / URCap"],
    ["ros", "ros — ROS 2 nodes"],
    ["pallet", "pallet — palletizing"],
    ["weld", "weld — welding path"],
    ["gesture", "gesture — hand gesture control"],
    ["sort", "sort — vision sorting"],
    ["draw", "draw — drawing robot"],
    ["follow", "follow — master/follower arm"],
    ["uav", "uav — delivery drone"],
    ["twin", "twin — UAV digital twin"],
    ["gate", "gate — simulation checks"]
  ];
  const MODEL_TYPES = [
    ["arm", "Robot arm"],
    ["drone", "Drone"],
    ["conveyor", "Conveyor / sorter"],
    ["holo", "Hologram"],
    ["vision", "Vision / other"]
  ];
  const SIM_TYPES = [
    ["none", "None"],
    ["palletizing", "Palletizing"],
    ["conveyor", "Conveyor sorting"],
    ["uav", "UAV flight"]
  ];

  const ui = {
    open: false,
    tab: "projects",
    editingId: null,
    isNew: false,
    section: "experience",
    lastFocus: null,
    toastTimer: null
  };

  /* ── section definitions for the Sections tab ─────────────────── */
  const SECTION_DEFS = {
    experience: {
      label: "Experience",
      intro: "Roles shown in the Experience monument and AR briefing.",
      type: "repeat",
      noun: "role",
      fields: [
        { name: "role", label: "Role", col: 1, placeholder: "Junior Robotics Software Engineer" },
        { name: "org", label: "Organisation", col: 1, placeholder: "Impaqt Robotics" },
        { name: "period", label: "Period", col: 2, placeholder: "2025 — Present" },
        { name: "points", label: "Highlights (one per line)", type: "lines", col: 2, placeholder: "Line one\nLine two" }
      ],
      blank: () => ({ role: "", org: "", period: "", points: [] })
    },
    education: {
      label: "Education",
      intro: "Degrees and institutions shown in the Education monument.",
      type: "repeat",
      noun: "qualification",
      fields: [
        { name: "school", label: "Institution / qualification", col: 1 },
        { name: "detail", label: "Detail", col: 1 }
      ],
      blank: () => ({ school: "", detail: "" })
    },
    skills: {
      label: "Skills",
      intro: "Skill groups; each group is a list of tools separated by commas.",
      type: "repeat",
      noun: "skill group",
      fields: [
        { name: "name", label: "Group name", col: 2 },
        { name: "items", label: "Items (comma separated)", type: "list", col: 2 }
      ],
      blank: () => ({ name: "", items: [] })
    },
    achievements: {
      label: "Achievements",
      intro: "Awards and records.",
      type: "repeat",
      noun: "achievement",
      fields: [
        { name: "title", label: "Achievement", col: 1 },
        { name: "year", label: "Year", col: 1 }
      ],
      blank: () => ({ title: "", year: "" })
    },
    certifications: {
      label: "Certifications",
      intro: "Courses and certifications.",
      type: "repeat",
      noun: "certification",
      fields: [
        { name: "name", label: "Certification", col: 1 },
        { name: "issuer", label: "Issuer", col: 1 }
      ],
      blank: () => ({ name: "", issuer: "" })
    },
    patent: {
      label: "Patent",
      intro: "Patent details shown in the Patent monument.",
      type: "simple",
      fields: [
        { name: "title", label: "Patent title", col: 2 },
        { name: "number", label: "Application / patent number", col: 2 },
        { name: "abstract", label: "Abstract", type: "textarea", col: 2, rows: 4 }
      ],
      blank: () => ({ title: "", number: "", abstract: "" })
    },
    resume: {
      label: "Resume",
      intro: "Short resume summary shown in the Resume monument.",
      type: "simple",
      fields: [
        { name: "summary", label: "Resume summary", type: "textarea", col: 2, rows: 4 }
      ],
      blank: () => ({ summary: "" })
    },
    contact: {
      label: "Contact",
      intro: "Contact details shown in the Contact monument. Email links open the visitor's mail client.",
      type: "simple",
      fields: [
        { name: "email", label: "Email", col: 1, type: "email" },
        { name: "phone", label: "Phone", col: 1 },
        { name: "location", label: "Location", col: 1 },
        { name: "message", label: "Invitation / message", col: 1, type: "textarea", rows: 2 }
      ],
      blank: () => ({ email: "", phone: "", location: "", message: "" })
    }
  };

  /* ── build overlay DOM ────────────────────────────────────────── */
  const root = document.createElement("div");
  root.id = "admin-overlay";
  root.hidden = true;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "admin-title");
  root.innerHTML = `
    <div class="adm-shell" role="document">
      <header class="adm-top">
        <div class="adm-reactor" aria-hidden="true"><i></i></div>
        <div class="adm-brand">
          <p class="adm-kicker">GMS // COMMAND DECK</p>
          <h2 id="admin-title">Settings &amp; Admin</h2>
        </div>
        <div class="adm-top-actions">
          <span id="admin-session-chip" class="adm-chip locked">LOCAL ACCESS</span>
          <button id="admin-close" class="adm-icon" type="button" aria-label="Close settings" title="Close (Esc)">✕</button>
        </div>
      </header>

      <div id="admin-login" class="adm-login">
        <div class="adm-login-card" id="admin-login-card">
          <div class="adm-login-head">
            <div class="adm-lock" aria-hidden="true">⌘</div>
            <div>
              <p class="adm-kicker">SECURE CONSOLE · OWNER ACCESS</p>
              <h3>Owner login</h3>
            </div>
          </div>
          <p class="adm-desc">Unlock the command deck to edit missions, add new projects and update every section of the portfolio.</p>
          <p id="admin-login-err" class="adm-login-err" role="alert"></p>
          <form id="admin-login-form" autocomplete="off" novalidate>
            <label class="adm-field">
              <span>Username</span>
              <input id="admin-user" name="user" type="text" autocomplete="username" placeholder="admin" autocapitalize="none" spellcheck="false" required />
            </label>
            <label class="adm-field">
              <span>Password</span>
              <span class="adm-pass-wrap">
                <input id="admin-pass" name="pass" type="password" autocomplete="current-password" placeholder="Enter password" required />
                <button class="adm-pass-toggle" type="button" data-pass-toggle="admin-pass" aria-label="Show password">Show</button>
              </span>
            </label>
            <button class="adm-btn block" type="submit">Authenticate →</button>
          </form>
          <div class="adm-hint">
            Default login → <code>admin</code> / <code>gms2026</code>. Change it in <b>Settings → Admin credentials</b>.
          </div>
          <p class="adm-note">
            <b>Local-only demo auth:</b> this site is a static folder with no server. Login state and content edits live only in this browser
            (<code>localStorage</code> / <code>sessionStorage</code>) — this lock is not real security and does not protect data on a shared computer.
          </p>
        </div>
      </div>

      <div id="admin-dash" class="adm-dash" hidden>
        <aside class="adm-side" aria-label="Admin sections">
          <button class="adm-tab on" type="button" data-tab="projects"><span class="ico">◈</span>Projects</button>
          <button class="adm-tab" type="button" data-tab="profile"><span class="ico">◉</span>Profile</button>
          <button class="adm-tab" type="button" data-tab="sections"><span class="ico">▤</span>Sections</button>
          <button class="adm-tab" type="button" data-tab="settings"><span class="ico">⚙</span>Settings</button>
          <button class="adm-tab" type="button" data-tab="backup"><span class="ico">⇅</span>Backup</button>
          <div class="adm-side-foot">
            <button id="admin-logout" class="adm-btn ghost sm" type="button">Sign out</button>
            <p class="adm-note">Edits save instantly to this browser's <b>localStorage</b> and update the 3D world live.</p>
          </div>
        </aside>

        <main class="adm-main" id="admin-main">
          <!-- PROJECTS -->
          <section class="adm-panel" data-panel="projects">
            <div class="adm-panel-head">
              <div>
                <p class="adm-kicker">PROJECTS</p>
                <h3>Spiral missions</h3>
                <p class="adm-desc">Edit any mission, add a new node to the spiral, or change its order. Saved changes appear immediately in the 3D world and the Project Control deck.</p>
              </div>
              <button id="adm-project-new" class="adm-btn gold" type="button">+ New mission</button>
            </div>
            <div class="adm-projects">
              <div class="adm-proj-list" id="adm-proj-list" aria-label="Missions"></div>
              <form id="adm-proj-form" class="adm-form" autocomplete="off" novalidate>
                <div class="adm-form-head">
                  <strong id="adm-proj-form-title">Edit mission</strong>
                  <span class="adm-mono" id="adm-proj-form-id"></span>
                </div>
                <input type="hidden" name="id" />
                <div class="adm-grid">
                  <label class="adm-field adm-col-2">
                    <span>Title</span>
                    <input name="title" type="text" maxlength="120" placeholder="e.g. Vision-Guided Bin Picking" required />
                  </label>
                  <label class="adm-field">
                    <span>Category</span>
                    <select name="category">${CATEGORIES.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select>
                  </label>
                  <label class="adm-field">
                    <span>Project Control schematic</span>
                    <select name="demo">${DEMOS.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select>
                  </label>
                  <label class="adm-field">
                    <span>3D node model</span>
                    <select name="modelType">${MODEL_TYPES.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select>
                  </label>
                  <label class="adm-field">
                    <span>In-world simulation</span>
                    <select name="simType">${SIM_TYPES.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select>
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Technologies (comma separated)</span>
                    <input name="technologies" type="text" placeholder="ROS 2, Python, Gazebo, OpenCV" />
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Tagline</span>
                    <input name="tagline" type="text" maxlength="180" placeholder="One punchy line shown at the top of the AR briefing" />
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Summary — the problem</span>
                    <textarea name="summary" rows="2" placeholder="What problem does this mission address?"></textarea>
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Description — the work</span>
                    <textarea name="description" rows="3" placeholder="What did you build, test and validate?"></textarea>
                  </label>
                  <label class="adm-field">
                    <span>Mission highlights (one per line)</span>
                    <textarea name="highlights" rows="4" placeholder="Built the control stack&#10;Validated in simulation"></textarea>
                  </label>
                  <label class="adm-field">
                    <span>Technical snapshot (Label: Value per line)</span>
                    <textarea name="specs" rows="4" placeholder="Platform: Universal Robots UR5&#10;Stack: ROS 2, Python"></textarea>
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Outcome</span>
                    <textarea name="outcome" rows="2" placeholder="What was the result or validation outcome?"></textarea>
                  </label>
                  <label class="adm-field">
                    <span>Code language</span>
                    <input name="lang" type="text" placeholder="Python / C++ / RAPID…" />
                  </label>
                  <label class="adm-field">
                    <span>Code download file (optional, relative path or URL)</span>
                    <input name="file" type="text" placeholder="code/example.py" />
                  </label>
                  <label class="adm-field adm-col-2">
                    <span>Code illustration (optional — shown in Project Control deck)</span>
                    <textarea name="code" rows="6" spellcheck="false" style="font-family:ui-monospace,monospace;font-size:12.5px" placeholder="// Illustrative example code"></textarea>
                  </label>
                </div>
                <div class="adm-actions">
                  <button class="adm-btn" type="submit">Save mission</button>
                  <button class="adm-btn ghost" type="button" id="adm-proj-revert">Revert changes</button>
                  <span class="spacer"></span>
                  <button class="adm-btn danger" type="button" id="adm-proj-delete">Delete mission</button>
                </div>
              </form>
            </div>
          </section>

          <!-- PROFILE -->
          <section class="adm-panel" data-panel="profile" hidden>
            <div class="adm-panel-head">
              <div>
                <p class="adm-kicker">PROFILE</p>
                <h3>Identity &amp; about</h3>
                <p class="adm-desc">These details appear on the HUD chip, the humanoid's floating label and the AR profile briefing.</p>
              </div>
            </div>
            <form id="adm-profile-form" class="adm-form" autocomplete="off" novalidate>
              <div class="adm-grid">
                <label class="adm-field"><span>Full name</span><input name="name" type="text" /></label>
                <label class="adm-field"><span>Professional title</span><input name="title" type="text" /></label>
                <label class="adm-field adm-col-2"><span>Tagline</span><input name="tagline" type="text" /></label>
                <label class="adm-field adm-col-2"><span>Role line</span><input name="role" type="text" /></label>
                <label class="adm-field"><span>Location</span><input name="location" type="text" /></label>
                <label class="adm-field"><span>Languages</span><input name="languages" type="text" /></label>
                <label class="adm-field"><span>Email</span><input name="email" type="email" /></label>
                <label class="adm-field"><span>Phone</span><input name="phone" type="text" /></label>
                <label class="adm-field adm-col-2"><span>Bio / about</span><textarea name="bio" rows="4"></textarea></label>
                <label class="adm-field adm-col-2"><span>Focus areas (comma separated)</span><input name="focus" type="text" placeholder="Industrial robot software, UAV autonomy…" /></label>
              </div>
              <div class="adm-actions">
                <button class="adm-btn" type="submit">Save profile</button>
                <span class="adm-mono">Updates HUD, humanoid label &amp; AR profile</span>
              </div>
            </form>
          </section>

          <!-- SECTIONS -->
          <section class="adm-panel" data-panel="sections" hidden>
            <div class="adm-panel-head">
              <div>
                <p class="adm-kicker">SECTIONS</p>
                <h3>Monuments &amp; timeline</h3>
                <p class="adm-desc">Edit the content behind the Experience, Education, Skills, Achievements, Certifications, Patent, Resume and Contact monuments.</p>
              </div>
            </div>
            <div class="adm-seg" id="adm-section-tabs" role="tablist" aria-label="Portfolio sections">
              ${Object.keys(SECTION_DEFS).map((k) => `<button type="button" role="tab" data-section="${k}">${esc(SECTION_DEFS[k].label)}</button>`).join("")}
            </div>
            <div id="adm-section-body"></div>
          </section>

          <!-- SETTINGS -->
          <section class="adm-panel" data-panel="settings" hidden>
            <div class="adm-panel-head">
              <div>
                <p class="adm-kicker">SETTINGS</p>
                <h3>World behaviour &amp; access</h3>
                <p class="adm-desc">Control the opening sequence and voice, then change the local admin username or password.</p>
              </div>
            </div>
            <form id="adm-settings-form" class="adm-form" autocomplete="off">
              <div class="adm-toggles">
                <label class="adm-toggle">
                  <span><strong>JARVIS boot sequence</strong><small>Shows the arc-reactor boot screen before the world comes online. Applies on next reload.</small></span>
                  <input type="checkbox" name="bootEnabled" />
                  <span class="adm-switch" aria-hidden="true"></span>
                </label>
                <label class="adm-toggle">
                  <span><strong>Intro spiral spin &amp; settle</strong><small>On load, the spiral visibly spins around the humanoid on the podium and then settles. Applies on next reload.</small></span>
                  <input type="checkbox" name="introSpin" />
                  <span class="adm-switch" aria-hidden="true"></span>
                </label>
                <label class="adm-toggle">
                  <span><strong>Voice replies</strong><small>Let the assistant speak short answers aloud when the microphone/voice toggle is on. Applies immediately.</small></span>
                  <input type="checkbox" name="speech" />
                  <span class="adm-switch" aria-hidden="true"></span>
                </label>
              </div>
              <div class="adm-actions">
                <button class="adm-btn" type="submit">Save preferences</button>
                <span class="adm-mono">Boot &amp; intro spin take effect on next reload</span>
              </div>
            </form>

            <h4 class="adm-subhead">Admin credentials</h4>
            <form id="adm-cred-form" class="adm-form" autocomplete="off" novalidate>
              <div class="adm-grid">
                <label class="adm-field"><span>Admin username</span><input name="adminUser" type="text" autocapitalize="none" spellcheck="false" /></label>
                <label class="adm-field"><span>Current password</span><input name="currentPass" type="password" autocomplete="current-password" placeholder="Required to save changes" /></label>
                <label class="adm-field"><span>New password (leave blank to keep)</span><input name="newPass" type="password" autocomplete="new-password" placeholder="At least 4 characters" /></label>
                <label class="adm-field"><span>Confirm new password</span><input name="confirmPass" type="password" autocomplete="new-password" placeholder="Repeat new password" /></label>
              </div>
              <div class="adm-actions">
                <button class="adm-btn gold" type="submit">Update credentials</button>
                <span class="adm-note" style="margin:0">Stored as a non-cryptographic hash in this browser's localStorage. It only gates this UI — it is not real security.</span>
              </div>
            </form>
          </section>

          <!-- BACKUP -->
          <section class="adm-panel" data-panel="backup" hidden>
            <div class="adm-panel-head">
              <div>
                <p class="adm-kicker">BACKUP</p>
                <h3>Export, import &amp; reset</h3>
                <p class="adm-desc">Because content lives in this browser only, export a JSON backup before switching browsers or clearing site data.</p>
              </div>
            </div>
            <div class="adm-cards">
              <div class="adm-card">
                <p class="adm-kicker">EXPORT</p>
                <h4>Download content backup</h4>
                <p>Exports all missions, profile sections and preferences as a JSON file. Admin passwords are excluded.</p>
                <div class="adm-stat" id="adm-backup-stats"></div>
                <div class="adm-actions"><button class="adm-btn" id="adm-export" type="button">Export JSON</button></div>
              </div>
              <div class="adm-card">
                <p class="adm-kicker">IMPORT</p>
                <h4>Restore from a backup</h4>
                <p>Load a previously exported JSON file. This replaces the current projects and profile in this browser; credentials stay unchanged.</p>
                <div class="adm-file-row">
                  <input type="file" id="adm-import-file" accept="application/json,.json" aria-label="Backup JSON file" />
                  <button class="adm-btn ghost" id="adm-import" type="button">Import backup</button>
                </div>
              </div>
              <div class="adm-card wide">
                <p class="adm-kicker">DANGER ZONE</p>
                <h4>Reset to original portfolio content</h4>
                <p>Restores the original 11 missions and profile text, removes custom projects, and resets the admin login to the defaults. This cannot be undone.</p>
                <div class="adm-actions">
                  <button class="adm-btn danger" id="adm-reset" type="button">Reset everything</button>
                  <button class="adm-btn ghost" id="adm-reload" type="button">Reload page</button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
    <div id="adm-toast" role="status" aria-live="polite"></div>
  `;
  document.body.appendChild(root);

  const loginView = $("#admin-login", root);
  const loginCard = $("#admin-login-card", root);
  const loginErr = $("#admin-login-err", root);
  const loginForm = $("#admin-login-form", root);
  const loginUser = $("#admin-user", root);
  const loginPass = $("#admin-pass", root);
  const dash = $("#admin-dash", root);
  const main = $("#admin-main", root);
  const sessionChip = $("#admin-session-chip", root);
  const toastEl = $("#adm-toast", root);

  /* ── toast ────────────────────────────────────────────────────── */
  function toast(message, kind) {
    toastEl.textContent = message;
    toastEl.className = "on" + (kind ? " " + kind : "");
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => { toastEl.className = ""; }, 3200);
  }

  /* ── login ────────────────────────────────────────────────────── */
  function setLoginError(message) {
    loginErr.textContent = message || "";
    loginErr.classList.toggle("on", !!message);
    if (message) {
      loginCard.classList.remove("shake");
      void loginCard.offsetWidth;
      loginCard.classList.add("shake");
    }
  }
  function showLogin() {
    loginView.hidden = false;
    dash.hidden = true;
    sessionChip.textContent = "LOCAL ACCESS";
    sessionChip.classList.add("locked");
    setLoginError("");
    setTimeout(() => { if (!root.hidden) loginUser.focus(); }, 30);
  }
  function showDash(tab) {
    loginView.hidden = true;
    dash.hidden = false;
    const user = core.getSettings().adminUser || "admin";
    sessionChip.textContent = "● ADMIN SESSION";
    sessionChip.classList.remove("locked");
    renderAll();
    setTab(tab || ui.tab || "projects");
  }
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = loginUser.value.trim();
    const pass = loginPass.value;
    if (!user || !pass) {
      setLoginError("Enter both username and password.");
      return;
    }
    if (!core.login(user, pass)) {
      setLoginError("Access denied. Check the username and password.");
      loginPass.value = "";
      loginPass.focus();
      return;
    }
    setLoginError("");
    loginForm.reset();
    toast("Authenticated · local admin session started.", "gold");
    showDash(ui.tab || "projects");
  });
  $$("[data-pass-toggle]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.passToggle);
      if (!input) return;
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      btn.textContent = hidden ? "Hide" : "Show";
      btn.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
    });
  });

  /* ── opening / closing ────────────────────────────────────────── */
  function openAdmin(tab) {
    if (ui.open) return;
    ui.open = true;
    ui.lastFocus = document.activeElement;
    root.hidden = false;
    document.body.classList.add("admin-open");
    if (core.isLoggedIn()) showDash(tab || ui.tab || "projects");
    else showLogin();
  }
  function closeAdmin() {
    if (!ui.open) return;
    ui.open = false;
    root.hidden = true;
    document.body.classList.remove("admin-open");
    if (ui.lastFocus && typeof ui.lastFocus.focus === "function") {
      try { ui.lastFocus.focus(); } catch (e) {}
    }
  }
  core.openAdmin = openAdmin;
  $("#admin-close", root).addEventListener("click", closeAdmin);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.open) {
      e.preventDefault();
      closeAdmin();
    }
  });
  const settingsBtn = document.getElementById("settings-btn");
  if (settingsBtn) settingsBtn.addEventListener("click", () => openAdmin("projects"));
  if (location.hash === "#admin" || location.hash === "#settings") {
    setTimeout(() => openAdmin("projects"), 300);
  }
  $("#admin-logout", root).addEventListener("click", () => {
    core.logout();
    ui.editingId = null;
    ui.isNew = false;
    ui.tab = "projects";
    showLogin();
    toast("Signed out of local admin.", "");
  });

  /* ── tab switching ────────────────────────────────────────────── */
  function setTab(tab) {
    if (!tab || !$('.adm-panel[data-panel="' + tab + '"]', root)) tab = "projects";
    ui.tab = tab;
    $$(".adm-tab", root).forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    $$(".adm-panel", root).forEach((p) => { p.hidden = p.dataset.panel !== tab; });
    if (tab === "projects") ensureProjectSelection();
    if (tab === "profile") fillProfileForm();
    if (tab === "sections") renderSection();
    if (tab === "settings") fillSettings();
    if (tab === "backup") renderBackupStats();
    main.scrollTop = 0;
  }
  $$(".adm-tab", root).forEach((btn) => btn.addEventListener("click", () => setTab(btn.dataset.tab)));

  /* ═══════════════════════════════════════════════════════════════
     PROJECTS
     ═══════════════════════════════════════════════════════════════ */
  const projList = $("#adm-proj-list", root);
  const projForm = $("#adm-proj-form", root);
  const projDelete = $("#adm-proj-delete", root);
  const projRevert = $("#adm-proj-revert", root);

  function blankProject() {
    return {
      id: null, title: "", category: "software", demo: "holo", modelType: "holo", simType: "none",
      technologies: [], tagline: "", summary: "", description: "", highlights: [], specs: [],
      outcome: "", code: "", file: "", lang: "Python"
    };
  }
  function fillProjectForm(p, isNew) {
    const f = projForm.elements;
    f.id.value = isNew || p.id == null ? "" : p.id;
    f.title.value = p.title || "";
    f.category.value = CATEGORIES.some(([v]) => v === p.category) ? p.category : "software";
    f.demo.value = DEMOS.some(([v]) => v === p.demo) ? p.demo : "holo";
    f.modelType.value = MODEL_TYPES.some(([v]) => v === p.modelType) ? p.modelType : "holo";
    f.simType.value = SIM_TYPES.some(([v]) => v === p.simType) ? p.simType : "none";
    f.technologies.value = (p.technologies || []).join(", ");
    f.tagline.value = p.tagline || "";
    f.summary.value = p.summary || "";
    f.description.value = p.description || "";
    f.highlights.value = (p.highlights || []).join("\n");
    f.specs.value = (p.specs || []).map((s) => (s[0] || "") + ": " + (s[1] || "")).join("\n");
    f.outcome.value = p.outcome || "";
    f.lang.value = p.lang || "Text";
    f.file.value = p.file || "";
    f.code.value = p.code || "";
    ui.editingId = isNew ? null : p.id;
    ui.isNew = !!isNew;
    $("#adm-proj-form-title", root).textContent = isNew ? "New mission" : "Edit mission";
    $("#adm-proj-form-id", root).textContent = isNew ? "UNSAVED NODE" : "NODE #" + p.id;
    projDelete.hidden = !!isNew;
    projDelete.disabled = !!isNew;
    renderProjectList();
    syncProjectDelete();
  }
  function ensureProjectSelection() {
    const projects = core.getProjects();
    if (ui.isNew) {
      renderProjectList();
      return;
    }
    let cur = projects.find((p) => p.id === ui.editingId);
    if (!cur) {
      cur = projects[0];
      ui.editingId = cur ? cur.id : null;
    }
    if (cur) fillProjectForm(cur, false);
    else fillProjectForm(blankProject(), true);
  }
  function renderProjectList() {
    const projects = core.getProjects();
    projList.innerHTML = projects.map((p, i) => {
      const on = !ui.isNew && p.id === ui.editingId;
      return `
        <div class="adm-proj-item${on ? " on" : ""}" data-id="${p.id}">
          <button type="button" class="adm-proj-pick" data-pick="${p.id}" aria-pressed="${on}">
            <span class="adm-num">${pad2(i + 1)}</span>
            <span><strong>${esc(p.title)}</strong><small>${esc(p.category)} · ${esc(p.demo || "holo")}</small></span>
          </button>
          <div class="adm-proj-order">
            <button type="button" data-move="-1" data-id="${p.id}" aria-label="Move ${esc(p.title)} up" title="Move up" ${i === 0 ? "disabled" : ""}>▲</button>
            <button type="button" data-move="1" data-id="${p.id}" aria-label="Move ${esc(p.title)} down" title="Move down" ${i === projects.length - 1 ? "disabled" : ""}>▼</button>
          </div>
        </div>`;
    }).join("");
  }
  projList.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      const id = Number(pick.dataset.pick);
      const p = core.getProjects().find((x) => x.id === id);
      if (p) {
        fillProjectForm(p, false);
        projForm.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      return;
    }
    const mv = e.target.closest("[data-move]");
    if (mv) {
      const id = Number(mv.dataset.id);
      const delta = Number(mv.dataset.move);
      if (!delta) return;
      core.moveProject(id, delta);
      renderProjectList();
      toast("Mission order updated on the spiral.", "");
    }
  });
  $("#adm-project-new", root).addEventListener("click", () => {
    fillProjectForm(blankProject(), true);
    setTab("projects");
    projForm.elements.title.focus();
  });
  projRevert.addEventListener("click", () => {
    if (ui.isNew) {
      const projects = core.getProjects();
      ui.isNew = false;
      ui.editingId = projects[0] ? projects[0].id : null;
      ensureProjectSelection();
      toast("Draft discarded.", "");
    } else {
      const p = core.getProjects().find((x) => x.id === ui.editingId);
      if (p) fillProjectForm(p, false);
      toast("Changes reverted.", "");
    }
  });
  projDelete.addEventListener("click", () => {
    if (ui.isNew || ui.editingId == null) return;
    const projects = core.getProjects();
    const idx = projects.findIndex((p) => p.id === ui.editingId);
    const cur = projects[idx];
    if (!cur) return;
    if (projects.length <= 1) {
      toast("Keep at least one mission on the spiral.", "err");
      return;
    }
    if (!window.confirm('Delete "' + cur.title + '"?\n\nThis removes the mission from the spiral, the AR display and the Project Control deck.')) return;
    try {
      core.deleteProject(cur.id);
      const after = core.getProjects();
      const next = after[Math.min(idx, after.length - 1)] || after[0];
      ui.editingId = next.id;
      ui.isNew = false;
      fillProjectForm(next, false);
      toast("Mission deleted.", "");
    } catch (err) {
      toast(err.message || "Could not delete mission.", "err");
    }
  });
  projForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = projForm.elements;
    const title = f.title.value.trim();
    if (!title) {
      toast("A mission needs a title.", "err");
      f.title.focus();
      return;
    }
    const specs = splitLines(f.specs.value).map((line) => {
      const i = line.indexOf(":");
      if (i < 0) return [line.trim(), ""];
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    }).filter((s) => s[0] && s[1]);
    const project = {
      id: f.id.value !== "" ? Number(f.id.value) : undefined,
      title,
      category: f.category.value,
      demo: f.demo.value,
      modelType: f.modelType.value,
      simType: f.simType.value,
      technologies: splitComma(f.technologies.value),
      tagline: f.tagline.value.trim(),
      summary: f.summary.value.trim(),
      description: f.description.value.trim(),
      highlights: splitLines(f.highlights.value),
      specs,
      outcome: f.outcome.value.trim(),
      code: f.code.value,
      file: f.file.value.trim(),
      lang: f.lang.value.trim() || "Text"
    };
    try {
      const saved = core.saveProject(project);
      ui.isNew = false;
      ui.editingId = saved.id;
      fillProjectForm(saved, false);
      toast("Mission saved · spiral, AR display and Project Control updated.", "gold");
    } catch (err) {
      toast(err.message || "Could not save mission.", "err");
    }
  });
  // Re-enable the Delete button after a new project is saved via showDash etc.
  function syncProjectDelete() {
    projDelete.hidden = ui.isNew || ui.editingId == null;
    projDelete.disabled = ui.isNew || ui.editingId == null;
  }

  /* ═══════════════════════════════════════════════════════════════
     PROFILE
     ═══════════════════════════════════════════════════════════════ */
  const profileForm = $("#adm-profile-form", root);
  function fillProfileForm() {
    const a = (core.getProfile() && core.getProfile().about) || {};
    const f = profileForm.elements;
    ["name", "title", "tagline", "role", "location", "languages", "email", "phone", "bio"].forEach((k) => {
      f[k].value = a[k] || "";
    });
    f.focus.value = Array.isArray(a.focus) ? a.focus.join(", ") : "";
  }
  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = profileForm.elements;
    const name = f.name.value.trim();
    if (!name) {
      toast("Name cannot be empty.", "err");
      f.name.focus();
      return;
    }
    const next = core.getProfile();
    next.about = next.about || {};
    ["name", "title", "tagline", "role", "location", "languages", "email", "phone", "bio"].forEach((k) => {
      next.about[k] = f[k].value.trim();
    });
    next.about.focus = splitComma(f.focus.value);
    try {
      core.setProfile(next);
      fillProfileForm();
      toast("Profile saved · HUD, humanoid label and AR profile updated.", "gold");
    } catch (err) {
      toast(err.message || "Could not save profile.", "err");
    }
  });

  /* ═══════════════════════════════════════════════════════════════
     SECTIONS
     ═══════════════════════════════════════════════════════════════ */
  const sectionTabs = $("#adm-section-tabs", root);
  const sectionBody = $("#adm-section-body", root);

  function fieldHtml(field, value) {
    const val = value == null ? "" : value;
    const cls = "adm-field" + (field.col === 2 ? " adm-col-2" : "");
    const attrs = `name="${field.name}" ${field.placeholder ? `placeholder="${esc(field.placeholder)}"` : ""}`;
    if (field.type === "textarea" || field.type === "lines") {
      const rows = field.rows || (field.type === "lines" ? 4 : 3);
      const v = field.type === "lines" ? (Array.isArray(val) ? val.join("\n") : val) : val;
      return `<label class="${cls}"><span>${esc(field.label)}</span><textarea ${attrs} rows="${rows}">${esc(v)}</textarea></label>`;
    }
    if (field.type === "list") {
      return `<label class="${cls}"><span>${esc(field.label)}</span><input ${attrs} type="text" value="${esc(Array.isArray(val) ? val.join(", ") : val)}" /></label>`;
    }
    return `<label class="${cls}"><span>${esc(field.label)}</span><input ${attrs} type="${field.type || "text"}" value="${esc(val)}" /></label>`;
  }
  function repeatCardHtml(def, item, idx) {
    return `
      <div class="adm-repeat" data-idx="${idx}">
        <div class="adm-repeat-head">
          <span>${esc(def.label)} · ${pad2(idx + 1)}</span>
          <button type="button" class="adm-remove" data-sec-remove="${idx}">Remove</button>
        </div>
        <div class="adm-grid">${def.fields.map((f) => fieldHtml(f, item[f.name])).join("")}</div>
      </div>`;
  }
  function renderSection(draft) {
    const key = ui.section;
    const def = SECTION_DEFS[key] || SECTION_DEFS.experience;
    $$("button", sectionTabs).forEach((b) => {
      const on = b.dataset.section === key;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    const profile = core.getProfile();
    let data = draft !== undefined ? draft : clone(profile[key] == null ? def.blank() : profile[key]);
    if (def.type === "repeat") {
      if (!Array.isArray(data)) data = [];
      if (!data.length) data = [def.blank()];
      const noun = esc(def.noun || "item");
      sectionBody.innerHTML = `
        <form class="adm-form" id="adm-section-form" autocomplete="off">
          <div class="adm-form-head">
            <strong>${esc(def.label)}</strong>
            <span class="adm-mono">${data.length} ${data.length === 1 ? noun.toUpperCase() : (noun.toUpperCase() + "S")}</span>
          </div>
          <p class="adm-desc" style="margin-bottom:14px">${esc(def.intro)}</p>
          <div class="adm-repeat-list" id="adm-repeat-list">
            ${data.map((item, i) => repeatCardHtml(def, item || def.blank(), i)).join("")}
          </div>
          <div class="adm-actions">
            <button type="button" class="adm-btn ghost" data-sec-add="1">+ Add ${noun}</button>
            <button type="submit" class="adm-btn">Save ${esc(def.label)}</button>
          </div>
        </form>`;
    } else {
      if (typeof data !== "object" || Array.isArray(data)) data = def.blank();
      sectionBody.innerHTML = `
        <form class="adm-form" id="adm-section-form" autocomplete="off">
          <div class="adm-form-head">
            <strong>${esc(def.label)}</strong>
            <span class="adm-mono">SINGLE RECORD</span>
          </div>
          <p class="adm-desc" style="margin-bottom:14px">${esc(def.intro)}</p>
          <div class="adm-grid">
            ${def.fields.map((f) => fieldHtml(f, data[f.name])).join("")}
          </div>
          <div class="adm-actions"><button type="submit" class="adm-btn">Save ${esc(def.label)}</button></div>
        </form>`;
    }
  }
  function collectRepeat(def) {
    return $$(".adm-repeat", sectionBody).map((card) => {
      const item = {};
      def.fields.forEach((f) => {
        const el = card.querySelector('[name="' + f.name + '"]');
        if (!el) return;
        if (f.type === "list") item[f.name] = splitComma(el.value);
        else if (f.type === "lines") item[f.name] = splitLines(el.value);
        else item[f.name] = el.value.trim();
      });
      return item;
    }).filter((item) => Object.keys(item).some((k) => {
      const v = item[k];
      return Array.isArray(v) ? v.length > 0 : String(v || "").trim().length > 0;
    }));
  }
  function collectSimple(def) {
    const form = $("#adm-section-form", sectionBody);
    const out = {};
    if (!form) return out;
    def.fields.forEach((f) => {
      const el = form.elements[f.name];
      out[f.name] = el ? el.value.trim() : "";
    });
    return out;
  }
  sectionTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-section]");
    if (!btn) return;
    ui.section = btn.dataset.section;
    renderSection();
  });
  sectionBody.addEventListener("click", (e) => {
    const key = ui.section;
    const def = SECTION_DEFS[key];
    if (!def || def.type !== "repeat") return;
    if (e.target.closest("[data-sec-add]")) {
      const draft = collectRepeat(def);
      draft.push(def.blank());
      renderSection(draft);
      const cards = $$(".adm-repeat", sectionBody);
      const last = cards[cards.length - 1];
      const first = last && last.querySelector("input, textarea");
      if (first) first.focus();
      return;
    }
    const rem = e.target.closest("[data-sec-remove]");
    if (rem) {
      const idx = Number(rem.dataset.secRemove);
      const draft = collectRepeat(def);
      draft.splice(idx, 1);
      renderSection(draft);
    }
  });
  sectionBody.addEventListener("submit", (e) => {
    if (!e.target.closest("#adm-section-form")) return;
    e.preventDefault();
    const key = ui.section;
    const def = SECTION_DEFS[key];
    if (!def) return;
    let value;
    if (def.type === "repeat") {
      value = collectRepeat(def);
      if (!value.length) {
        toast("Add at least one entry, or keep one filled in.", "err");
        return;
      }
    } else {
      value = collectSimple(def);
    }
    const next = core.getProfile();
    next[key] = value;
    try {
      core.setProfile(next);
      renderSection(clone(value));
      toast(def.label + " saved · monument and AR briefing updated.", "gold");
    } catch (err) {
      toast(err.message || "Could not save section.", "err");
    }
  });

  /* ═══════════════════════════════════════════════════════════════
     SETTINGS
     ═══════════════════════════════════════════════════════════════ */
  const settingsForm = $("#adm-settings-form", root);
  const credForm = $("#adm-cred-form", root);
  function fillSettings() {
    const s = core.getSettings();
    const f = settingsForm.elements;
    f.bootEnabled.checked = s.bootEnabled !== false;
    f.introSpin.checked = s.introSpin !== false;
    f.speech.checked = s.speech !== false;
    credForm.elements.adminUser.value = s.adminUser || "admin";
    credForm.elements.currentPass.value = "";
    credForm.elements.newPass.value = "";
    credForm.elements.confirmPass.value = "";
  }
  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = settingsForm.elements;
    try {
      core.setSettings({
        bootEnabled: f.bootEnabled.checked,
        introSpin: f.introSpin.checked,
        speech: f.speech.checked
      });
      toast("Preferences saved.", "gold");
    } catch (err) {
      toast(err.message || "Could not save preferences.", "err");
    }
  });
  credForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = credForm.elements;
    const user = f.adminUser.value.trim();
    const cur = f.currentPass.value;
    const np = f.newPass.value;
    const cf = f.confirmPass.value;
    if (!user) {
      toast("Username cannot be empty.", "err");
      f.adminUser.focus();
      return;
    }
    if (!cur) {
      toast("Enter your current password to save credential changes.", "err");
      f.currentPass.focus();
      return;
    }
    if (np && np.length < 4) {
      toast("New password must be at least 4 characters.", "err");
      f.newPass.focus();
      return;
    }
    if (np && np !== cf) {
      toast("New password and confirmation do not match.", "err");
      f.confirmPass.focus();
      return;
    }
    try {
      core.changePassword(cur, np || cur, user);
      fillSettings();
      const s = core.getSettings();
      sessionChip.textContent = "● ADMIN SESSION";
      toast("Credentials updated for this browser.", "gold");
    } catch (err) {
      toast(err.message || "Could not update credentials.", "err");
    }
  });

  /* ═══════════════════════════════════════════════════════════════
     BACKUP
     ═══════════════════════════════════════════════════════════════ */
  function renderBackupStats() {
    const el = $("#adm-backup-stats", root);
    if (!el) return;
    let bytes = 0;
    try { bytes = new Blob([JSON.stringify(core.getState())]).size; } catch (e) {
      try { bytes = JSON.stringify(core.getState()).length; } catch (e2) {}
    }
    const st = core.getState();
    el.innerHTML = `
      <span>${st.projects.length} missions</span>
      <span>${(bytes / 1024).toFixed(1)} KB stored</span>
      <span>${core.isPersistent ? "localStorage active" : "localStorage unavailable"}</span>
      <span>user: ${esc(st.settings.adminUser || "admin")}</span>`;
  }
  $("#adm-export", root).addEventListener("click", () => {
    try {
      const data = core.getExport();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gms-robotics-world-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 600);
      toast("Backup exported (admin passwords excluded).", "gold");
    } catch (err) {
      toast("Export failed: " + (err.message || "unknown error"), "err");
    }
  });
  $("#adm-import", root).addEventListener("click", async () => {
    const input = $("#adm-import-file", root);
    const file = input.files && input.files[0];
    if (!file) {
      toast("Choose a JSON backup file first.", "err");
      return;
    }
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (err) {
      toast("That file is not valid JSON.", "err");
      return;
    }
    if (!window.confirm("Import this backup?\n\nIt replaces the projects and profile stored in this browser. Your current admin login is kept.")) return;
    try {
      core.importData(data);
      input.value = "";
      ui.editingId = null;
      ui.isNew = false;
      renderAll();
      setTab("projects");
      toast("Backup imported · world and Project Control updated.", "gold");
    } catch (err) {
      toast(err.message || "Could not import that backup.", "err");
    }
  });
  $("#adm-reset", root).addEventListener("click", () => {
    if (!window.confirm("Reset everything?\n\nRestores the original 11 missions and profile text, removes custom projects, and resets the admin login to defaults (admin / gms2026). This cannot be undone.")) return;
    try {
      core.resetDefaults();
      ui.editingId = null;
      ui.isNew = false;
      ui.tab = "projects";
      renderAll();
      sessionChip.textContent = "● ADMIN SESSION";
      fillSettings();
      toast("Content reset to the original defaults.", "gold");
    } catch (err) {
      toast(err.message || "Reset failed.", "err");
    }
  });
  $("#adm-reload", root).addEventListener("click", () => location.reload());

  /* ── coordinate refresh ───────────────────────────────────────── */
  function renderAll() {
    renderProjectList();
    fillProfileForm();
    renderSection();
    fillSettings();
    renderBackupStats();
    renderProjectList();
  }

  // reflect external store changes (e.g. another tab or console call)
  window.addEventListener("storage", (e) => {
    if (e.key !== core.storageKey) return;
    location.reload();
  });

  if (!core.isPersistent) {
    const hint = root.querySelector(".adm-hint");
    if (hint) {
      hint.innerHTML = "<b>localStorage is unavailable</b> in this browser mode, so edits will be lost when the page reloads. Try a normal browser window.";
    }
  }
})();
