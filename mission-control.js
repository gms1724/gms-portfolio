(() => {
  let missions = Array.isArray(window.MISSIONS) ? window.MISSIONS : [];
  const overlay = document.querySelector('#mission-overlay');
  const launch = document.querySelector('#mission-launch');
  const list = document.querySelector('#mc-items');
  const detail = document.querySelector('#mc-detail');
  const close = document.querySelector('#mc-close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected = 0, filter = 'all', running = !reduced, elapsed = 0, last = 0;
  const escape = s => String(s == null ? '' : s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  function matches(m) { return filter === 'all' || (filter === 'other' ? !['industrial','uav','software'].includes(m.category) : m.category === filter); }
  function syncLaunch() {
    const count = launch && launch.querySelector('.mc-count');
    if (count) count.textContent = missions.length + ' ↗';
    if (missions.length && selected >= missions.length) selected = missions.length - 1;
  }
  function paintList() {
    syncLaunch();
    list.innerHTML = missions.map((m,i)=>matches(m)?`<button type="button" class="mc-item" data-mission="${i}" aria-pressed="${i===selected}"><span class="mc-number">${String(i+1).padStart(2,'0')}</span><span><strong>${escape(m.title)}</strong><small>${escape((m.category||'mission').replace(/_/g,' '))}</small></span></button>`:'').join('');
    document.querySelector('#mc-total').textContent = missions.filter(matches).length + ' PROJECT' + (missions.filter(matches).length === 1 ? '' : 'S');
  }
  function paintDetail() {
    if (!missions.length) { detail.innerHTML = '<p class="mc-kicker">No missions</p><h2>The spiral is empty</h2><p class="mc-lede">Open Settings → Admin to add your first mission.</p>'; return; }
    if (!matches(missions[selected])) { const first = missions.findIndex(matches); if (first >= 0) selected = first; }
    const m = missions[selected]; elapsed=0; last=0;
    const tags = Array.isArray(m.tags) ? m.tags : [];
    const highlights = Array.isArray(m.highlights) ? m.highlights : [];
    const specs = Array.isArray(m.specs) ? m.specs : [];
    const demo = (m.demo || 'holo');
    const hasCode = !!m.code;
    const refs = window.GMSWorkcells?.references(m.id) || [];
    const refSource = refs.length ? `<details class="mc-code"><summary>3D model references</summary><div class="mc-code-inner">${refs.map(([title,url])=>`<p><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a></p>`).join('')}</div></details>` : "";

    detail.innerHTML = `<p class="mc-kicker">Mission ${String(selected+1).padStart(2,'0')} / ${String(missions.length).padStart(2,'0')} &nbsp; · &nbsp; ${escape(m.category)}</p><h2>${escape(m.title)}</h2>${m.tagline ? `<p class="mc-tagline">${escape(m.tagline)}</p>` : ''}<p class="mc-lede">${escape(m.summary || '')}</p><div class="mc-tags">${tags.map(t=>`<span class="mc-tag">${escape(t)}</span>`).join('')}</div><div class="mc-grid"><div class="mc-visual"><div class="mc-visual-top"><span>SCHEMATIC / ${escape(demo.toUpperCase())}</span><span>● SIMULATED</span></div><canvas aria-label="Animated illustration of ${escape(m.title)}"></canvas><div class="mc-visual-bottom">${window.GMSWorkcells?.get(m.id) ? '<button type="button" data-action="model">View briefing</button>' : ''}<span>Illustration, not real hardware footage</span><button type="button" data-action="run">${running?'Pause':'Play'}</button></div></div><div class="mc-contribution"><p class="mc-kicker">The work</p><h3>Contribution</h3><p>${escape(m.contribution || '')}</p></div></div>${(highlights.length || specs.length || m.outcome) ? `<div class="mc-extra">${highlights.length ? `<div class="mc-extra-card"><p class="mc-kicker">Mission highlights</p><ul>${highlights.map(h=>`<li>${escape(h)}</li>`).join('')}</ul></div>` : ''}${specs.length ? `<div class="mc-extra-card"><p class="mc-kicker">Technical snapshot</p><dl>${specs.map(sp=>`<div><dt>${escape(sp[0])}</dt><dd>${escape(sp[1])}</dd></div>`).join('')}</dl></div>` : ''}${m.outcome ? `<div class="mc-extra-card mc-outcome"><p class="mc-kicker">Outcome</p><p>${escape(m.outcome)}</p></div>` : ''}</div>` : ''}<details class="mc-code"${hasCode ? '' : ' open'}><summary>Inspect code &nbsp; / &nbsp; ${escape(m.lang || 'Text')}</summary><div class="mc-code-inner">${hasCode ? `<p>Newly written illustration based on the project description—not original project or employer source.</p><pre><code>${escape(m.code)}</code></pre><div class="mc-code-actions"><button type="button" data-action="copy">Copy code</button>${m.file ? `<a href="${escape(m.file)}" download>Download example ↓</a>` : ''}</div>` : '<p>No code illustration has been attached to this mission yet. Add one from Settings → Admin → Projects.</p>'}</div></details>${refSource}<p class="mc-safety">Examples are illustrative and unverified. Do not run on real hardware without independent engineering and safety validation.</p><div class="mc-footer"><button type="button" data-action="prev">← Previous mission</button><span>${String(selected+1).padStart(2,'0')} / ${String(missions.length).padStart(2,'0')}</span><button type="button" data-action="next">Next mission →</button></div>`;
    paintList();
  }
  function openDeck(id) {
    const n=String(id??'').replace(/^p/i,'');
    const i=missions.findIndex(m=>String(m.id).replace(/^p/i,'')===n);
    if(i>=0){selected=i;filter='all';document.querySelectorAll('[data-mc-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mcFilter==='all')));}
    overlay.hidden=false;paintDetail();close.focus();
  }
  window.GMSMissionControl=Object.freeze({open:openDeck});
  function closeDeck() { overlay.hidden=true; launch.focus(); }
  launch.addEventListener('click',openDeck);close.addEventListener('click',closeDeck);
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeDeck()});
  document.addEventListener('keydown',e=>{if(!overlay.hidden && e.key==='Escape'){e.stopImmediatePropagation();closeDeck()} else if (!overlay.hidden && e.key==='Tab') { const f=[...overlay.querySelectorAll('button:not([disabled]),a[href],summary')].filter(el=>el.getClientRects().length); if(!f.length)return; if(e.shiftKey && document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey && document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()} }},true);
  document.querySelector('.mc-filters').addEventListener('click',e=>{const b=e.target.closest('[data-mc-filter]');if(!b)return;filter=b.dataset.mcFilter; document.querySelectorAll('[data-mc-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b)); const first=missions.findIndex(matches); if(!matches(missions[selected]))selected=first;paintDetail();});
  list.addEventListener('click',e=>{const b=e.target.closest('[data-mission]');if(!b)return;selected=+b.dataset.mission;paintDetail();if(innerWidth<761)detail.scrollTop=0;});
  detail.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='model'){const m=missions[selected];window.GMSFloor?.brief(m.id);return;}if(a==='run'){running=!running;b.textContent=running?'Pause':'Play';last=0;}if(a==='prev'||a==='next'){let eligible=missions.map((m,i)=>matches(m)?i:-1).filter(i=>i>=0),pos=eligible.indexOf(selected);selected=eligible[(pos+(a==='next'?1:-1)+eligible.length)%eligible.length];paintDetail();detail.scrollTop=0;}if(a==='copy'){try{await navigator.clipboard.writeText(missions[selected].code);b.textContent='Copied';}catch{b.textContent='Select code to copy';}setTimeout(()=>{if(b.isConnected)b.textContent='Copy code'},1800);}});
  function fit(canvas) {
    const w = canvas.clientWidth || 320;
    const h = canvas.clientHeight || 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function screenOf(card) {
    const canvas = card.querySelector("canvas");
    if (!canvas) return null;
    return fit(canvas);
  }

  function drawDemo(kind, time, card) {
    const fitted = screenOf(card);
    if (!fitted) return;
    const { ctx, w, h } = fitted;
    if (window.GMSWorkcells?.draw(missions[selected]?.id ?? kind, time, ctx, w, h)) return;
    ctx.clearRect(0, 0, w, h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#071722");bg.addColorStop(1,"#10283c");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="rgba(90,215,230,.1)";ctx.lineWidth=1;
    for(let x=16;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
    for(let y=16;y<h;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
    ctx.strokeStyle="rgba(102,238,240,.32)";ctx.strokeRect(12,12,w-24,h-24);
    ctx.shadowColor="#5ef7f0";ctx.shadowBlur=8;
    const u = (time % 4) / 4;
    if (kind === "pallet") {
      for (let i = 0; i < 9; i++) {
        const c = i % 3;
        const r = Math.floor(i / 3);
        const on = i < Math.floor(u * 9) + 1;
        ctx.fillStyle = on ? "#C4A574" : "rgba(246,241,232,0.08)";
        ctx.fillRect(36 + c * 54, h - 70 - r * 36, 46, 28);
      }
      ctx.fillStyle = "#66e9eb";
      ctx.fillRect(40 + (Math.floor(u * 9) % 3) * 54, 36, 18, 10);
    } else if (kind === "weld") {
      ctx.strokeStyle = "#66e9eb";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, h * 0.62);
      ctx.lineTo(w - 40, h * 0.62);
      ctx.stroke();
      const x = 40 + u * (w - 80);
      ctx.strokeStyle = "#e9ffff";
      ctx.beginPath();
      ctx.moveTo(x, h * 0.62);
      ctx.lineTo(x - 10, h * 0.38);
      ctx.stroke();
    } else if (kind === "gesture") {
      const x = 50 + Math.sin(time * 1.2) * 30;
      const y = h * 0.45 + Math.cos(time) * 20;
      ctx.fillStyle = "#85fff0";
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#66e9eb";
      ctx.beginPath();
      ctx.moveTo(w * 0.62, h * 0.75);
      ctx.lineTo(w * 0.62 + (x - 80) * 0.4, h * 0.45);
      ctx.lineTo(w * 0.78, h * 0.35 + (y - h * 0.45) * 0.3);
      ctx.stroke();
    } else if (kind === "sort") {
      ["#74e7ef", "#85fff0", "#b7a8ff"].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(40 + i * 90, h - 56, 70, 24);
      });
      const x = 40 + (time * 40) % (w - 80);
      ctx.fillStyle = ["#74e7ef", "#85fff0", "#b7a8ff"][Math.floor(time) % 3];
      ctx.beginPath();
      ctx.arc(x, 48, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "draw") {
      ctx.strokeStyle = "#66e9eb";
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.28, h * 0.28, w * 0.44, h * 0.4);
      ctx.fillStyle = "#e9ffff";
      const p = u * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(w * 0.5 + Math.cos(p) * w * 0.18, h * 0.48 + Math.sin(p) * h * 0.16, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "follow") {
      [0.32, 0.68].forEach((px, i) => {
        const lag = i ? 0.35 : 0;
        const a = Math.sin(time * 1.4 - lag);
        ctx.strokeStyle = i ? "#66e9eb" : "#e9ffff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * px, h * 0.72);
        ctx.lineTo(w * px + a * 28, h * 0.42);
        ctx.lineTo(w * px + a * 46, h * 0.28);
        ctx.stroke();
      });
    } else if (kind === "uav") {
      const a = time * 0.8;
      const x = w * 0.5 + Math.cos(a) * (w * 0.28);
      const y = h * 0.46 + Math.sin(a) * 28;
      ctx.strokeStyle = "rgba(102,233,235,0.45)";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.46, w * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#e9ffff";
      ctx.fillRect(x - 14, y - 4, 28, 8);
      ctx.strokeStyle = "#85fff0";
      ctx.strokeRect(w * 0.5 - 12, h * 0.46 - 12, 24, 24);
    } else if (kind === "twin") {
      ctx.beginPath();
      for (let i = 0; i < 80; i++) {
        const x = 24 + i * ((w - 48) / 80);
        const y = h * 0.5 + Math.sin(i * 0.2 + time) * 18 + Math.sin(i * 1.7) * 8;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = "rgba(246,241,232,0.35)";
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 80; i++) {
        const x = 24 + i * ((w - 48) / 80);
        const y = h * 0.5 + Math.sin(i * 0.2 + time) * 18;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = "#85fff0";
      ctx.stroke();
    } else if (kind === "ur") {
      const left=36, right=w-36, y=h*.5, p=(time%2)/2;
      ctx.shadowBlur=0;ctx.fillStyle="rgba(20,56,69,.8)";ctx.fillRect(left,36,w-72,h-72);
      ctx.strokeStyle="#69e7e9";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(left+55,y);ctx.lineTo(right-55,y);ctx.stroke();
      ctx.shadowColor="#65f7ef";ctx.shadowBlur=14;ctx.fillStyle="#a5fffa";ctx.beginPath();ctx.arc(left+55+p*(w-182),y,5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      [[left+18,"OPERATOR"],[w/2-31,"URCAP"],[right-80,"ROBOT"]].forEach(([x,label])=>{ctx.fillStyle="#0b2735";ctx.strokeStyle="#60cbd2";ctx.fillRect(x,y-26,62,52);ctx.strokeRect(x,y-26,62,52);ctx.fillStyle="#e4ffff";ctx.font="10px system-ui";ctx.fillText(label,x+5,y+4)});
    } else if (kind === "ros") {
      [[w * 0.25, h * 0.4, "scan"], [w * 0.55, h * 0.4, "avoid"], [w * 0.78, h * 0.4, "cmd"]].forEach(([x, y, label]) => {
        ctx.strokeStyle = "#66e9eb";
        ctx.strokeRect(x - 36, y - 18, 72, 36);
        ctx.fillStyle = "#e9ffff";
        ctx.font = "14px system-ui, sans-serif";
        ctx.fillText(label, x - 16, y + 4);
      });
    } else if (kind === "gate") {
      ["Reach", "Collision", "Frames", "Hardware"].forEach((label, i) => {
        const on = u > i / 4;
        ctx.fillStyle = on ? "#85fff0" : "rgba(246,241,232,0.12)";
        ctx.fillRect(36, 36 + i * 40, 18, 18);
        ctx.fillStyle = "#e9ffff";
        ctx.font = "16px system-ui, sans-serif";
        ctx.fillText(label, 66, 50 + i * 40);
      });
    }
  }


  function frame(now){if(!overlay.hidden && missions.length){if(last && running && !reduced)elapsed+=Math.min((now-last)/1000,0.1);last=now;drawDemo((missions[selected]&&missions[selected].demo)||'holo',reduced?1.2:elapsed,detail)}else last=0;requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  /* live store sync — admin edits update the deck instantly */
  syncLaunch();
  if (window.GMSCore && typeof window.GMSCore.subscribe === 'function') {
    window.GMSCore.subscribe(function () {
      missions = Array.isArray(window.MISSIONS) ? window.MISSIONS : [];
      syncLaunch();
      if (!overlay.hidden) paintDetail();
    });
  }
  window.addEventListener('gms:changed', function () {
    missions = Array.isArray(window.MISSIONS) ? window.MISSIONS : [];
    syncLaunch();
    if (!overlay.hidden) paintDetail();
  });
})();
