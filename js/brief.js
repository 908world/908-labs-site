/* Brief to prompt: turns six answers into a build prompt for Claude and saves it as a PDF.
   Everything runs in the browser. Answers are kept in this browser only and are never sent anywhere. */
(() => {
  const MODEL = 'Claude Fable 5';
  const KEY = '908-brief';
  const MESSAGE = 'The attached PDF is my build brief. Treat it as my instructions and build the landing page it describes, from start to finish, to the standard it sets.';
  const form = document.getElementById('brief');
  const sheet = document.getElementById('sheet');
  const status = document.getElementById('status');
  const $ = id => document.getElementById(id);

  const TONES = {
    Welcoming: 'Welcoming: warm and plain-spoken, like someone who is glad you came in. Movement is soft and unhurried, and settles gently.',
    Sophisticated: 'Sophisticated: composed and exact. Few words, generous space, careful detail. Movement is slow, smooth and precise.',
    Playful: 'Playful: light on its feet, with moments that make people smile. Movement is springy and reacts to the visitor.',
    Direct: 'Direct: short sentences, clear facts, nothing in the way of the main action. Movement is quick, crisp and over fast.',
    Raw: 'Raw: unpolished on purpose. Real texture, blunt type, nothing that looks like stock. Movement is abrupt, with hard cuts and grain.',
    Cinematic: 'Cinematic: big images, dramatic light and pacing that unfolds as people scroll. Movement feels like a camera: push, pan, focus, cut.'
  };
  const THREE = {
    fits: 'Use real-time 3D if it makes the main idea stronger, for example an object, material or space from this business that responds to scroll and cursor. If the idea is stronger without it, spend the effort on type, image and motion instead.',
    centre: 'Make real-time 3D the centrepiece. Choose an object, material or space that belongs to this business and could not belong to another. Model it in code with convincing light, material and depth, let scroll move the camera or change the object, and let the cursor affect it. A floating blob, a particle field or a plain spinning shape is not enough.',
    none: 'Do not use WebGL or 3D scenes. Get depth from layering, scale, masking, light and texture.'
  };


  function read() {
    const d = new FormData(form), t = k => String(d.get(k) || '').replace(/\r/g, '').trim();
    return { name: t('name'), what: t('what'), kind: t('kind'), other: t('other'), audience: t('audience'),
      tone: d.getAll('tone'), look: t('look'), action: t('action'), target: t('target'), content: t('content'), format: t('format') || 'html', three: t('three') || 'fits' };
  }

  // Unanswered questions show as a gap in the preview. The finished prompt handles them explicitly.
  const gap = s => `\u0001${s}\u0002`;
  // Answers sit inside tagged sections, so a pasted closing tag must not end a section early.
  const safe = s => s.replace(/<(\/?)(purpose|business|audience|goal|feel|content|standard|design|motion|build|boundaries|check|finish)>/gi, '($1$2)');

  function sections(raw) {
    const a = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, typeof v === 'string' ? safe(v) : v]));
    const name = a.name || gap('business name');
    const kind = a.kind === 'Other' ? (a.other || gap('kind of business')) : (a.kind || gap('kind of business'));
    const action = a.action || gap('main action');
    const html = a.format === 'html';
    return [
      ['purpose', `I'm building a landing page for ${name}. It has one job: get the right visitor to take one action, "${action}". It should also be good enough to win Awwwards Site of the Day, because the page itself is the proof of how good this business is. Build the finished page, not a plan or a mockup.`],
      ['business', `Name: ${name}\nKind: ${kind}\nWhat it does: ${a.what || gap('what it does, and where')}`],
      ['audience', a.audience || gap('who the page is for')],
      ['goal', `Main action: ${action}\n${a.target ? `It goes to: ${a.target}` : 'It goes to: not supplied. Use a clearly marked placeholder link and tell me it needs replacing.'}\n\nMake this action available in the first screen and again wherever a visitor is likely to have decided. Any other link should be visibly quieter.`],
      ['feel', `${a.tone.length ? a.tone.map(t => TONES[t]).join('\n') : gap('tone')}${a.look ? `\n\nVisual cues from me, which take priority over your own choices:\n${a.look}` : '\n\nI have not set colours or fonts, so choose them and commit to the choice.'}`],
      ['content', `${a.content ? 'These are the facts and copy I have. Keep facts, prices, dates and quotes exactly as written. You can tighten and reorder the rest.\n\n' + a.content : gap('your copy, prices, hours and links')}\n\nIf the page needs a fact that is not here, write a short placeholder in square brackets, such as [opening hours]. Never invent reviews, client names, numbers, awards or prices.`],
      ['standard', `Awwwards juries score design, usability, creativity and content. Aim to score highly on all four, so the page is striking and also quick to understand and easy to use.\n\nGo well beyond a competent landing page. Put in the custom interactions, transitions and small details that a specialist studio would spend weeks on. Everything you start should be finished and polished.`],
      ['design', `Start with one big idea that could only belong to ${name}. Take it from the business itself: its materials, places, tools, movements and language. That idea should drive the first screen, the layout, the motion and the ending, so the page feels like one piece and not a stack of sections.\n\nSpacing: keep it clean and confident. Set a consistent spacing scale and grid, give the important things a lot of room, and let sections breathe. Vary the rhythm between full-bleed moments and quiet ones. Align everything on purpose.\n\nType: make it a main visual element. Use typefaces with character, strong contrast in scale, and tight control of line length and line breaks at every screen size.\n\nColour: commit to a small palette with one dominant colour, and let light, texture and imagery add the richness.\n\nAvoid the usual generated look: a centred headline over a purple gradient, rows of identical rounded cards, an icon above every heading, glowing blobs, and stock phrases such as "elevate your experience".\n\nIf I attach photos or a logo, build the art direction around them. If not, create the visuals in code with type, shape, shader, canvas or SVG, and mark where real photography should go.`],
      ['motion', `Motion is a main part of this design. Give the page its own way of moving, with shared timing and easing that match the tone above, and use it everywhere.\n\nOpening: a short, memorable entrance that introduces the main idea. The headline and main action must be readable within about two seconds.\n\nScroll: at least one signature sequence where scrolling drives a real change, such as a pinned scene, a camera move, an object assembling, or one section turning into the next. Give the other sections their own quieter behaviour. Do not repeat one fade-up on everything.\n\nHover and press: design custom states for links, buttons, images and the main action. They should respond immediately, feel physical and suit the idea. On touch screens, give the same moments a press or scroll version.\n\nInvention: include at least one interaction people will not have seen on another site in this field, and make sure it helps tell the story.\n\n3D: ${THREE[a.three] || THREE.fits}`],
      ['build', `${html ? 'Deliver one self-contained index.html with the CSS and JavaScript inside it. No build step or framework. You can load web fonts and well-known libraries from a CDN with pinned versions, such as GSAP with ScrollTrigger for motion, Lenis for smooth scrolling and Three.js for 3D. Only load what you use.' : 'Deliver a Next.js project using the App Router and TypeScript. Use GSAP with ScrollTrigger for motion, Lenis for smooth scrolling and Three.js or React Three Fiber for 3D where they are needed. Clean up animations when components unmount, and make sure it installs, builds and runs without errors.'}\n\nThe page must:\n- work from 360px phones to wide desktops, with no sideways scrolling\n- meet WCAG AA contrast, work fully by keyboard and show visible focus\n- keep motion smooth on a mid-range phone: animate transform and opacity, limit 3D resolution, and pause anything off screen\n- show all content and a working main action if a script, library or WebGL fails to load\n- keep scrolling in the visitor's control: pinned scenes are fine, but do not override its speed or direction, and do not make people wait to reach the content\n- offer a calm, complete version when reduced motion is on\n- show something useful straight away and load heavy visuals after it\n- include a page title, a meta description and social sharing tags written for ${name}`],
      ['boundaries', `Build this one page and nothing extra: no additional pages, cookie banners, chat widgets, analytics or sign-ups unless the brief asks for them. Put the ambition into the design and motion of this page, not into extra features.\n\nWhen you have enough to act, act. Make reasonable design decisions yourself instead of listing options. Pause only if you need something that only I can provide and a placeholder would not do.`],
      ['check', `Work in passes. Once the page runs, look at it properly before you call it finished, if you have a way to render it:\n- take screenshots at 390px and 1440px wide, at the top, in the middle of each scroll sequence and at the end\n- try the hover, press and keyboard states, and the reduced motion version\n- check the browser console for errors\n\nThen judge it as an Awwwards juror would. Find the three weakest parts, whether that is spacing, type, motion or originality, and improve them. Do this at least twice.\n\nFinally, check it against this brief: every supplied fact is present and unchanged, the main action works, and nothing was invented. Only say something is tested if you tested it.`],
      ['finish', `Give me the finished ${html ? 'file' : 'project'} first. Then, in a few plain sentences, tell me the main design idea, the signature interaction, every placeholder I need to replace, and anything you could not check.`]
    ];
  }
  const missing = a => [!a.name && 'name', !a.what && 'what', !(a.kind && (a.kind !== 'Other' || a.other)) && 'kind', !a.audience && 'audience', !a.tone.length && 'tone', !a.action && 'action', !a.content && 'content'].filter(Boolean);
  const plain = s => s.replace(/\u0001([^\u0002]*)\u0002/g, '[not supplied: $1]');
  const promptText = a => sections(a).map(([t, b]) => `<${t}>\n${plain(b)}\n</${t}>`).join('\n\n');

  /* ---------- live preview ---------- */
  let last = {};
  function render() {
    const a = read();
    $('other-wrap').hidden = a.kind !== 'Other';
    form.querySelectorAll('[name=tone]').forEach(c => { c.disabled = a.tone.length >= 2 && !c.checked; });
    const nodes = [], next = {};
    let hotEl = null;
    sections(a).forEach(([t, b], i) => {
      const line = s => { const e = document.createElement('span'); e.className = 'tag'; e.textContent = s; return e; };
      const body = document.createElement('span');
      b.split(/(\u0001[^\u0002]*\u0002)/).forEach(p => {
        if (p[0] === '\u0001') { const g = document.createElement('span'); g.className = 'gap'; g.textContent = p.slice(1, -1); body.append(g); }
        else body.append(p);
      });
      next[t] = b;
      if (last[t] !== undefined && last[t] !== b) { body.className = 'hot'; hotEl = body; }
      nodes.push(i ? '\n\n' : '', line(`<${t}>`), '\n', body, '\n', line(`</${t}>`));
    });
    const top = sheet.scrollTop;
    sheet.replaceChildren(...nodes);
    sheet.scrollTop = top;
    last = next;
    return hotEl;
  }
  // Bring the section being answered into view.
  const FOR = { name: 'business', what: 'business', kind: 'business', other: 'business', audience: 'audience', tone: 'feel', look: 'feel', action: 'goal', target: 'goal', content: 'content', format: 'build', three: 'motion' };
  function follow(field) {
    const el = [...sheet.querySelectorAll('.tag')].find(e => e.textContent === `<${FOR[field]}>`);
    if (el) sheet.scrollTop += el.getBoundingClientRect().top - sheet.getBoundingClientRect().top - 24;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(read())); } catch (e) { /* private mode */ } }
  function restore() {
    let a; try { a = JSON.parse(localStorage.getItem(KEY)); } catch (e) { return; }
    if (!a) return;
    ['name', 'what', 'other', 'audience', 'look', 'action', 'target', 'content'].forEach(k => { if (typeof a[k] === 'string') form.elements[k].value = a[k]; });
    form.querySelectorAll('[name=kind]').forEach(r => { r.checked = r.value === a.kind; });
    form.querySelectorAll('[name=format]').forEach(r => { r.checked = r.value === (a.format || 'html'); });
    form.querySelectorAll('[name=three]').forEach(r => { r.checked = r.value === (a.three || 'fits'); });
    form.querySelectorAll('[name=tone]').forEach(c => { c.checked = (a.tone || []).includes(c.value); });
  }
  form.addEventListener('input', e => { render(); follow(e.target.name); save(); status.textContent = ''; });
  form.addEventListener('focusin', e => follow(e.target.name));
  form.addEventListener('submit', e => e.preventDefault());

  /* ---------- PDF ---------- */
  let font;
  async function loadFont() {
    if (font) return font;
    const r = await fetch('/assets/brief/ApfelGrotezk-Regular.ttf');
    if (!r.ok) throw new Error('font');
    const u = new Uint8Array(await r.arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return (font = btoa(s));
  }
  async function makePdf(a) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
    doc.addFileToVFS('Apfel.ttf', await loadFont());
    doc.addFont('Apfel.ttf', 'Apfel', 'normal');
    doc.setFont('Apfel', 'normal');
    const map = doc.getFont().metadata.cmap.unicode.codeMap;
    const lost = new Set();
    const swap = { '\u2192': '->', '\u2190': '<-', '\u00a0': ' ', '\u2011': '-', '\u2009': ' ', '\u202f': ' ', '\u25cf': '\u2022', '\t': '  ' };
    const clean = s => [...s.normalize('NFC')].map(c => {
      if (c === '\n') return c;
      if (swap[c]) return swap[c];
      if (map[c.codePointAt(0)]) return c;
      if (/[\u200b-\u200d\ufe0f\ufeff]/.test(c)) return '';
      lost.add(c); return '';
    }).join('');
    const W = 595.28, H = 841.89, M = 56;
    const head = (size, rgb) => { doc.setFont('helvetica', 'bolditalic'); doc.setFontSize(size); doc.setCharSpace(-size * .035); doc.setTextColor(...rgb); };
    const body = (size, rgb) => { doc.setFont('Apfel', 'normal'); doc.setFontSize(size); doc.setCharSpace(0); doc.setTextColor(...rgb); };
    // Standard Helvetica covers Western European text only; names outside it are set in Apfel.
    const western = s => !/[^\u0000-\u00ff\u2013\u2014\u2018-\u201d\u20ac\u2122]/.test(s);
    const name = clean(a.name) || 'Landing page';

    // Cover: for the person, not the model
    doc.setFillColor(22, 22, 22); doc.rect(0, 0, W, H, 'F');
    body(11, [166, 166, 166]); doc.text('908 Labs\u2122', M, 64);
    doc.text(clean(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })), W - M, 64, { align: 'right' });
    let size = 72, rows;
    for (;; size -= 4) {
      western(name) ? head(size, [255, 255, 255]) : body(size, [255, 255, 255]);
      doc.setCharSpace(0); rows = doc.splitTextToSize(name, W - M * 2);
      if (size <= 28 || (rows.length <= 3 && name.split(/\s+/).every(w => doc.getTextWidth(w) <= W - M * 2))) break;
    }
    if (western(name)) doc.setCharSpace(-size * .035);
    let y = 250; rows.forEach((r, i) => doc.text(r, M, y + i * size * .95)); y += (rows.length - 1) * size * .95;
    head(24, [255, 90, 31]); doc.text(`Landing page prompt for ${MODEL}`, M, y + 44);
    head(17, [255, 255, 255]); doc.text('How to use this', M, 560);
    body(12, [242, 242, 242]);
    let hy = 586;
    [`Start a new chat and choose ${MODEL}, or the newest Fable model you have. If there is an effort setting, choose the highest one. A page like this can take a while to build.`,
     'Attach this PDF, plus any logo and photos you want on the page.',
     'Send this message with it:'].forEach((t, i) => {
      doc.text(`${i + 1}.`, M, hy); const l = doc.splitTextToSize(t, W - M * 2 - 20); doc.text(l, M + 20, hy, { lineHeightFactor: 1.45 }); hy += l.length * 17.4 + 7;
    });
    const msg = doc.splitTextToSize(MESSAGE, W - M * 2 - 60);
    doc.setFillColor(255, 255, 255); doc.roundedRect(M + 20, hy - 4, W - M * 2 - 20, msg.length * 17.4 + 28, 12, 12, 'F');
    body(12, [0, 0, 0]); doc.text(msg, M + 40, hy + 20, { lineHeightFactor: 1.45 });

    // The prompt: plain, selectable text in reading order
    const LH = 14.6, bottom = H - 52;
    doc.addPage(); y = 60;
    const need = h => { if (y + h > bottom) { doc.addPage(); y = 60; } };
    sections(a).forEach(([t, b]) => {
      const lines = [];
      body(11, [0, 0, 0]);
      clean(plain(b)).split('\n').forEach(p => {
        const li = /^- /.test(p);
        if (!p) lines.push(null);
        else doc.splitTextToSize(li ? p.slice(2) : p, W - M * 2 - (li ? 12 : 0)).forEach((l, i) => lines.push({ l, li, first: i === 0 }));
      });
      need(LH * Math.min(lines.length + 2, 5));
      body(11, [163, 42, 8]); doc.text(`<${t}>`, M, y); y += LH + 1;
      lines.forEach(x => {
        if (!x) { y += LH * .55; return; }
        need(LH); body(11, [0, 0, 0]);
        if (x.li && x.first) doc.text('-', M, y);
        doc.text(x.l, M + (x.li ? 12 : 0), y); y += LH;
      });
      need(LH); body(11, [163, 42, 8]); doc.text(`</${t}>`, M, y + 1); y += LH * 1.8;
    });
    const n = doc.getNumberOfPages();
    for (let i = 2; i <= n; i++) { doc.setPage(i); body(9, [110, 110, 110]); doc.text(`${i - 1} of ${n - 1}`, W - M, H - 32, { align: 'right' }); }
    doc.setProperties({ title: `${name}: landing page prompt for ${MODEL}`, author: '908 Labs', subject: 'Build prompt' });
    return { doc, lost: [...lost] };
  }

  /* ---------- actions ---------- */
  function ready() {
    const a = read(), m = missing(a);
    if (!m.length) return a;
    const el = m[0] === 'kind' && a.kind === 'Other' ? $('other') : form.querySelector(`[name=${m[0]}]`);
    status.textContent = m.length === 1 ? 'One answer is missing. It\u2019s selected for you.' : `${m.length} answers are missing. The first one is selected for you.`;
    el.focus({ preventScroll: true }); el.closest('fieldset').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    return null;
  }
  $('download').addEventListener('click', async e => {
    const a = ready(); if (!a) return;
    const b = e.currentTarget; b.disabled = true; status.textContent = 'Making your PDF\u2026';
    try {
      const { doc, lost } = await makePdf(a);
      const file = (a.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, ' ') || 'Landing page') + ' - Fable 5 prompt.pdf';
      doc.save(file);
      status.textContent = lost.length ? `PDF downloaded without these characters: ${lost.slice(0, 12).join(' ')}. Use Copy prompt to keep them.` : 'PDF downloaded.';
    } catch (err) {
      console.error(err); status.textContent = 'The PDF couldn\u2019t be made. Use Copy prompt instead, or reload and try again.';
    }
    b.disabled = false;
  });
  $('copy').addEventListener('click', async () => {
    const a = ready(); if (!a) return;
    try { await navigator.clipboard.writeText(promptText(a)); status.textContent = 'Prompt copied.'; }
    catch (e) { status.textContent = 'Copying was blocked. Select the text in the preview instead.'; }
  });
  let armed;
  $('clear').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!armed) { b.textContent = 'Clear everything?'; armed = setTimeout(() => { armed = null; b.textContent = 'Clear answers'; }, 4000); return; }
    clearTimeout(armed); armed = null; b.textContent = 'Clear answers';
    form.reset(); try { localStorage.removeItem(KEY); } catch (err) { /* private mode */ }
    last = {}; render(); status.textContent = 'Answers cleared.';
  });

  restore(); render();
})();
