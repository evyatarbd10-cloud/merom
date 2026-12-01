/* מרום – רשת חברתית לבעלי עסקים
 * אפליקציית עמוד-יחיד (SPA) ללא תלויות. כל הנתונים נשמרים ב-localStorage של הדפדפן.
 */
(() => {
  'use strict';

  const STORE_KEY = 'merom:v1';
  const CATS = window.MEROM_CATEGORIES;
  const catById = Object.fromEntries(CATS.map((c) => [c.id, c]));

  // ---------- State ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    const seed = JSON.parse(JSON.stringify(window.MEROM_SEED));
    return { ...seed, me: null, liked: {}, saved: {}, following: {} };
  }
  let state = loadState();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('אין מספיק מקום באחסון הדפדפן – נסו תמונה קטנה יותר');
    }
  }

  const biz = (id) => state.businesses.find((b) => b.id === id);
  const post = (id) => state.posts.find((p) => p.id === id);
  const postsOf = (bid) => state.posts.filter((p) => p.businessId === bid).sort((a, b) => b.createdAt - a.createdAt);
  const followersCount = (b) => (b.baseFollowers ?? seededNumber(b.id, 120, 4800)) + (state.following[b.id] ? 1 : 0);
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function seededNumber(str, min, max) {
    let h = 0;
    for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return min + (h % (max - min));
  }

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

  function timeAgo(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'עכשיו';
    const m = Math.floor(s / 60);
    if (m < 60) return `לפני ${m} דק׳`;
    const h = Math.floor(m / 60);
    if (h < 24) return h === 1 ? 'לפני שעה' : `לפני ${h} שעות`;
    const d = Math.floor(h / 24);
    if (d < 7) return d === 1 ? 'אתמול' : `לפני ${d} ימים`;
    return new Date(ts).toLocaleDateString('he-IL');
  }

  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : String(n));

  function phoneIntl(phone) {
    const d = String(phone || '').replace(/\D/g, '');
    return d.startsWith('0') ? '972' + d.slice(1) : d;
  }

  function avatarHtml(b, size = 'md') {
    if (!b) return '';
    const bg = `linear-gradient(135deg, ${b.color[0]}, ${b.color[1]})`;
    const inner = b.avatarImg ? `<img src="${esc(b.avatarImg)}" alt="">` : esc(b.avatar);
    return `<span class="avatar avatar-${size}" style="background:${bg}">${inner}</span>`;
  }

  function mediaHtml(p, cls = '') {
    if (p.image) return `<div class="media ${cls}"><img src="${esc(p.image)}" alt="${esc(p.caption).slice(0, 80)}" loading="lazy"></div>`;
    const a = p.art;
    return `<div class="media art ${cls}" style="background:linear-gradient(135deg, ${a.bg[0]}, ${a.bg[1]})">
      <span class="art-emoji">${esc(a.emoji)}</span>
      ${a.title ? `<span class="art-title">${esc(a.title)}</span>` : ''}
    </div>`;
  }

  const verifiedBadge = (b) => (b.verified ? '<span class="verified" title="עסק מאומת">✔</span>' : '');

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2600);
  }

  // ---------- Modal ----------
  const modal = $('#modal');
  const modalBody = $('#modalBody');
  let onModalClose = null;

  function openModal(html, { wide = false, onClose = null } = {}) {
    modalBody.innerHTML = html;
    modal.querySelector('.modal-card').classList.toggle('wide', wide);
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    onModalClose = onClose;
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modalBody.innerHTML = '';
    document.body.classList.remove('no-scroll');
    if (onModalClose) { const fn = onModalClose; onModalClose = null; fn(); }
  }
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // ---------- Post card ----------
  function postCard(p) {
    const b = biz(p.businessId);
    if (!b) return '';
    const liked = !!state.liked[p.id];
    const saved = !!state.saved[p.id];
    const likes = p.likes + (liked ? 1 : 0);
    const lastComments = p.comments.slice(-2);
    return `
    <article class="post card" data-post="${p.id}">
      <header class="post-head">
        <a href="#/b/${b.id}" class="post-biz">
          ${avatarHtml(b, 'sm')}
          <span>
            <strong>${esc(b.name)}</strong>${verifiedBadge(b)}
            <small>${esc(catById[b.category]?.name || '')} · ${esc(b.city)}</small>
          </span>
        </a>
        ${b.id !== state.me ? followBtn(b, true) : ''}
      </header>
      <div class="post-media" data-action="dbl-like">
        ${mediaHtml(p)}
        ${p.price ? `<span class="price-tag">${esc(p.price)}</span>` : ''}
        <span class="heart-burst">❤️</span>
      </div>
      <div class="post-actions">
        <button class="icon-btn ${liked ? 'liked' : ''}" data-action="like" aria-label="לייק">${liked ? '❤️' : '🤍'}</button>
        <button class="icon-btn" data-action="comments" aria-label="תגובות">💬</button>
        <button class="icon-btn" data-action="share" aria-label="שיתוף">📤</button>
        <span class="spacer"></span>
        <button class="icon-btn" data-action="save" aria-label="שמירה">${saved ? '🔖' : '📑'}</button>
      </div>
      <div class="post-body">
        <div class="likes">${fmt(likes)} לייקים</div>
        <p class="caption"><a href="#/b/${b.id}"><strong>${esc(b.name)}</strong></a> ${nl2br(p.caption)}</p>
        ${p.tags?.length ? `<p class="tags">${p.tags.map((t) => `<a href="#/explore?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join(' ')}</p>` : ''}
        ${p.comments.length > 2 ? `<button class="link-btn" data-action="comments">צפייה בכל ${p.comments.length} התגובות</button>` : ''}
        ${lastComments.map((c) => `<p class="comment"><strong>${esc(c.user)}</strong> ${esc(c.text)}</p>`).join('')}
        <div class="post-foot">
          <time>${timeAgo(p.createdAt)}</time>
          ${b.phone && b.id !== state.me ? `<a class="contact-mini" href="https://wa.me/${phoneIntl(b.phone)}?text=${encodeURIComponent('היי, ראיתי את הפוסט שלכם במרום 🙂')}" target="_blank" rel="noopener">💬 לפנות לעסק</a>` : ''}
        </div>
      </div>
    </article>`;
  }

  function followBtn(b, small = false) {
    const on = !!state.following[b.id];
    return `<button class="btn ${on ? 'btn-ghost' : 'btn-primary'} ${small ? 'btn-sm' : ''}" data-action="follow" data-biz="${b.id}">${on ? 'במעקב' : 'מעקב'}</button>`;
  }

  // ---------- Views ----------
  function viewHome() {
    const posts = [...state.posts].sort((a, b) => {
      // פוסטים של עסקים שאני עוקב אחריהם קודם
      const fa = state.following[a.businessId] ? 1 : 0;
      const fb = state.following[b.businessId] ? 1 : 0;
      return fb - fa || b.createdAt - a.createdAt;
    });
    const suggestions = state.businesses.filter((b) => b.id !== state.me && !state.following[b.id]).slice(0, 5);
    const me = state.me && biz(state.me);

    app.innerHTML = `
    <div class="home">
      <section class="feed">
        <div class="stories card">${storiesHtml()}</div>
        ${!me ? `
        <div class="cta card">
          <div>
            <strong>יש לך עסק? 🚀</strong>
            <p>פתחו פרופיל עסקי בחינם, שתפו עבודות ומבצעים, ותנו ללקוחות חדשים למצוא אתכם.</p>
          </div>
          <a href="#/me" class="btn btn-primary">פתיחת פרופיל עסקי</a>
        </div>` : ''}
        ${posts.map(postCard).join('') || '<p class="empty">אין עדיין פוסטים</p>'}
      </section>
      <aside class="sidebar">
        ${me ? `
        <a href="#/b/${me.id}" class="me-box">
          ${avatarHtml(me, 'md')}
          <span><strong>${esc(me.name)}</strong><small>@${esc(me.handle)}</small></span>
        </a>` : ''}
        ${suggestions.length ? `
        <div class="side-title">עסקים שכדאי להכיר</div>
        <ul class="suggest-list">
          ${suggestions.map((b) => `
          <li>
            <a href="#/b/${b.id}" class="suggest">${avatarHtml(b, 'sm')}<span><strong>${esc(b.name)}</strong><small>${esc(catById[b.category]?.name)} · ${esc(b.city)}</small></span></a>
            ${followBtn(b, true)}
          </li>`).join('')}
        </ul>` : ''}
        <div class="side-title">קטגוריות</div>
        <div class="chips">${CATS.map((c) => `<a class="chip" href="#/explore?cat=${c.id}">${c.emoji} ${esc(c.name)}</a>`).join('')}</div>
        <p class="side-foot">מרום © ${new Date().getFullYear()} · הרשת של בעלי העסקים</p>
      </aside>
    </div>`;
  }

  function storiesHtml() {
    const ids = [...new Set([...(state.me ? [state.me] : []), ...state.stories, ...Object.keys(state.following)])]
      .filter((id) => biz(id) && postsOf(id).length);
    if (!ids.length) return '<p class="muted">אין סטוריז כרגע</p>';
    return ids.map((id) => {
      const b = biz(id);
      return `<button class="story" data-action="story" data-biz="${id}">
        <span class="story-ring">${avatarHtml(b, 'lg')}</span>
        <span class="story-name">${esc(id === state.me ? 'הסטורי שלי' : b.name)}</span>
      </button>`;
    }).join('');
  }

  function viewExplore(params) {
    const cat = params.get('cat') || '';
    const q = (params.get('q') || '').trim();
    let posts = [...state.posts];
    if (cat) posts = posts.filter((p) => biz(p.businessId)?.category === cat);
    if (q) {
      const ql = q.toLowerCase();
      posts = posts.filter((p) => {
        const b = biz(p.businessId);
        return [p.caption, ...(p.tags || []), b?.name, b?.city].join(' ').toLowerCase().includes(ql);
      });
    }
    posts.sort((a, b) => (b.likes + b.comments.length * 5) - (a.likes + a.comments.length * 5));
    const businesses = state.businesses.filter((b) => !cat || b.category === cat);

    app.innerHTML = `
    <section class="explore">
      <div class="chips scroll">
        <a class="chip ${!cat ? 'active' : ''}" href="#/explore">🌐 הכל</a>
        ${CATS.map((c) => `<a class="chip ${cat === c.id ? 'active' : ''}" href="#/explore?cat=${c.id}">${c.emoji} ${esc(c.name)}</a>`).join('')}
      </div>
      ${q ? `<h2 class="section-title">תוצאות עבור "${esc(q)}" <a class="link-btn" href="#/explore">ניקוי</a></h2>` : ''}
      ${businesses.length ? `
      <h2 class="section-title">עסקים ${cat ? 'ב' + esc(catById[cat].name) : 'מומלצים'}</h2>
      <div class="biz-cards">
        ${businesses.map((b) => `
        <a href="#/b/${b.id}" class="biz-card card">
          ${avatarHtml(b, 'lg')}
          <strong>${esc(b.name)}${verifiedBadge(b)}</strong>
          <small>${esc(catById[b.category]?.name)} · ${esc(b.city)}</small>
          <small class="muted">${fmt(followersCount(b))} עוקבים</small>
        </a>`).join('')}
      </div>` : ''}
      <h2 class="section-title">פוסטים פופולריים</h2>
      ${posts.length ? `<div class="grid">${posts.map(gridItem).join('')}</div>` : '<p class="empty">לא נמצאו פוסטים 🤷</p>'}
    </section>`;
  }

  function gridItem(p) {
    const liked = !!state.liked[p.id];
    return `<button class="grid-item" data-action="open-post" data-post="${p.id}">
      ${mediaHtml(p)}
      <span class="grid-overlay">❤️ ${fmt(p.likes + (liked ? 1 : 0))} &nbsp; 💬 ${p.comments.length}</span>
    </button>`;
  }

  function viewBusiness(id) {
    const b = biz(id);
    if (!b) { app.innerHTML = '<p class="empty">העסק לא נמצא</p>'; return; }
    const posts = postsOf(id);
    const isMe = id === state.me;
    const c = catById[b.category];
    app.innerHTML = `
    <section class="profile">
      <header class="profile-head">
        ${avatarHtml(b, 'xl')}
        <div class="profile-info">
          <div class="profile-name">
            <h1>${esc(b.name)}${verifiedBadge(b)}</h1>
            <span class="handle">@${esc(b.handle)}</span>
          </div>
          <ul class="stats">
            <li><strong>${posts.length}</strong> פוסטים</li>
            <li><strong>${fmt(followersCount(b))}</strong> עוקבים</li>
            <li><strong>${fmt(b.baseFollowing ?? seededNumber(b.id + 'f', 20, 400))}</strong> במעקב</li>
          </ul>
          <span class="cat-badge">${c?.emoji} ${esc(c?.name)}</span>
          <p class="bio">${nl2br(b.bio)}</p>
          <ul class="biz-details">
            ${b.city ? `<li>📍 ${esc(b.city)}</li>` : ''}
            ${b.hours ? `<li>🕒 ${esc(b.hours)}</li>` : ''}
            ${b.phone ? `<li>📞 <a href="tel:${esc(b.phone)}" dir="ltr">${esc(b.phone)}</a></li>` : ''}
            ${b.website ? `<li>🔗 <a href="${esc(b.website)}" target="_blank" rel="noopener" dir="ltr">${esc(b.website.replace(/^https?:\/\//, ''))}</a></li>` : ''}
          </ul>
          <div class="profile-actions">
            ${isMe ? `
              <button class="btn btn-primary" data-action="create">➕ פוסט חדש</button>
              <button class="btn btn-ghost" data-action="edit-profile">✏️ עריכת פרופיל</button>
            ` : `
              ${followBtn(b)}
              ${b.phone ? `<a class="btn btn-whatsapp" href="https://wa.me/${phoneIntl(b.phone)}?text=${encodeURIComponent('היי, הגעתי אליכם דרך מרום 🙂')}" target="_blank" rel="noopener">💬 וואטסאפ</a>
              <a class="btn btn-ghost" href="tel:${esc(b.phone)}">📞 התקשרות</a>` : ''}
            `}
          </div>
        </div>
      </header>
      <div class="tabs"><span class="tab active">▦ פוסטים</span></div>
      ${posts.length ? `<div class="grid">${posts.map(gridItem).join('')}</div>` : `
        <div class="empty">
          <p>📷 עדיין אין פוסטים</p>
          ${isMe ? '<button class="btn btn-primary" data-action="create">שיתוף הפוסט הראשון</button>' : ''}
        </div>`}
    </section>`;
  }

  function viewSaved() {
    const posts = state.posts.filter((p) => state.saved[p.id]);
    app.innerHTML = `
    <section class="explore">
      <h2 class="section-title">🔖 פוסטים שמורים</h2>
      ${posts.length ? `<div class="grid">${posts.map(gridItem).join('')}</div>` : '<p class="empty">עוד לא שמרתם פוסטים. לחצו על 📑 בפוסט כדי לשמור אותו כאן.</p>'}
    </section>`;
  }

  function viewMe() {
    if (state.me && biz(state.me)) { location.hash = `#/b/${state.me}`; return; }
    app.innerHTML = `
    <section class="onboard card">
      <h1>פתיחת פרופיל עסקי 🚀</h1>
      <p class="muted">לוקח פחות מדקה. אפשר לשנות הכל אחר כך.</p>
      ${profileForm({})}
    </section>`;
    bindProfileForm($('#profileForm'), null);
  }

  // ---------- Profile form ----------
  const AVATARS = ['🏪', '☕', '🍕', '🥖', '💅', '💇', '👗', '🛋️', '🪚', '💪', '🛠️', '⚡', '🎉', '📸', '💻', '🌿', '🐾', '🚗', '🎨', '📚'];
  const COLORS = [['#f6d365', '#fda085'], ['#f093fb', '#f5576c'], ['#43e97b', '#38f9d7'], ['#a18cd1', '#fbc2eb'], ['#30cfd0', '#330867'], ['#667eea', '#764ba2'], ['#ff9a9e', '#fecfef'], ['#c79081', '#dfa579']];

  function profileForm(b) {
    const avatar = b.avatar || AVATARS[0];
    const color = b.color || COLORS[5];
    return `
    <form id="profileForm" class="form">
      <label>שם העסק *<input name="name" required maxlength="40" value="${esc(b.name)}" placeholder="למשל: קפה הפינה"></label>
      <label>שם משתמש *<input name="handle" required maxlength="30" pattern="[a-zA-Z0-9_.]+" dir="ltr" value="${esc(b.handle)}" placeholder="cafe_hapina"></label>
      <div class="row">
        <label>קטגוריה *
          <select name="category" required>
            ${CATS.map((c) => `<option value="${c.id}" ${b.category === c.id ? 'selected' : ''}>${c.emoji} ${esc(c.name)}</option>`).join('')}
          </select>
        </label>
        <label>עיר *<input name="city" required maxlength="30" value="${esc(b.city)}" placeholder="תל אביב"></label>
      </div>
      <label>על העסק<textarea name="bio" rows="3" maxlength="300" placeholder="מה אתם עושים? למה לבחור בכם?">${esc(b.bio)}</textarea></label>
      <div class="row">
        <label>טלפון / וואטסאפ<input name="phone" type="tel" dir="ltr" maxlength="15" value="${esc(b.phone)}" placeholder="050-0000000"></label>
        <label>שעות פעילות<input name="hours" maxlength="60" value="${esc(b.hours)}" placeholder="א׳–ה׳ 9:00–18:00"></label>
      </div>
      <label>אתר אינטרנט<input name="website" type="url" dir="ltr" value="${esc(b.website)}" placeholder="https://"></label>
      <fieldset>
        <legend>תמונת פרופיל</legend>
        <div class="avatar-picker">
          ${AVATARS.map((a) => `<label class="pick"><input type="radio" name="avatar" value="${a}" ${a === avatar ? 'checked' : ''}><span>${a}</span></label>`).join('')}
        </div>
        <label class="file-label">או העלאת לוגו <input type="file" name="avatarFile" accept="image/*"></label>
      </fieldset>
      <fieldset>
        <legend>צבע מותג</legend>
        <div class="color-picker">
          ${COLORS.map((c, i) => `<label class="pick"><input type="radio" name="color" value="${i}" ${c[0] === color[0] ? 'checked' : ''}><span style="background:linear-gradient(135deg,${c[0]},${c[1]})"></span></label>`).join('')}
        </div>
      </fieldset>
      <button class="btn btn-primary btn-block" type="submit">${b.id ? 'שמירת שינויים' : 'יצירת הפרופיל'}</button>
      ${b.id ? '<button class="btn btn-danger-ghost btn-block" type="button" data-action="logout">יציאה מהפרופיל העסקי</button>' : ''}
    </form>`;
  }

  function bindProfileForm(form, existing) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const handle = String(fd.get('handle')).trim().toLowerCase();
      if (state.businesses.some((x) => x.handle === handle && x.id !== existing?.id)) {
        toast('שם המשתמש תפוס – נסו שם אחר');
        return;
      }
      const file = fd.get('avatarFile');
      let avatarImg = existing?.avatarImg || null;
      if (file && file.size) avatarImg = await resizeImage(file, 300);
      const data = {
        name: String(fd.get('name')).trim(),
        handle,
        category: fd.get('category'),
        city: String(fd.get('city')).trim(),
        bio: String(fd.get('bio')).trim(),
        phone: String(fd.get('phone')).trim(),
        hours: String(fd.get('hours')).trim(),
        website: String(fd.get('website')).trim(),
        avatar: fd.get('avatar') || AVATARS[0],
        color: COLORS[Number(fd.get('color') ?? 5)],
        avatarImg,
      };
      if (existing) {
        Object.assign(existing, data);
        save();
        closeModal();
        toast('הפרופיל עודכן ✔');
        render();
      } else {
        const b = { id: uid('b'), verified: false, baseFollowers: 0, baseFollowing: 0, ...data };
        state.businesses.push(b);
        state.me = b.id;
        save();
        toast('ברוכים הבאים למרום! 🎉');
        location.hash = `#/b/${b.id}`;
      }
    });
  }

  // ---------- Image resize ----------
  function resizeImage(file, max = 1080) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- Create post ----------
  const ART_EMOJIS = ['🔥', '✨', '🎉', '💥', '🛍️', '🏷️', '📢', '❤️', '🌟', '🎁'];
  function openCreate() {
    if (!state.me || !biz(state.me)) {
      toast('קודם צריך לפתוח פרופיל עסקי');
      location.hash = '#/me';
      return;
    }
    openModal(`
      <h2>פוסט חדש</h2>
      <form id="postForm" class="form">
        <div class="upload" id="uploadBox">
          <input type="file" id="postFile" accept="image/*" hidden>
          <div id="uploadPreview" class="upload-preview">
            <span>📷</span>
            <strong>העלאת תמונה</strong>
            <small>או השאירו ריק ליצירת כרטיס טקסט צבעוני</small>
          </div>
        </div>
        <div id="artOptions">
          <label>כותרת לכרטיס<input name="artTitle" maxlength="30" placeholder="למשל: מבצע סוף שבוע!"></label>
          <div class="avatar-picker small">
            ${ART_EMOJIS.map((a, i) => `<label class="pick"><input type="radio" name="artEmoji" value="${a}" ${i === 0 ? 'checked' : ''}><span>${a}</span></label>`).join('')}
          </div>
        </div>
        <label>תיאור *<textarea name="caption" rows="4" required maxlength="1000" placeholder="ספרו ללקוחות על המוצר, השירות או המבצע..."></textarea></label>
        <div class="row">
          <label>מחיר (אופציונלי)<input name="price" maxlength="25" placeholder="99 ₪"></label>
          <label>תגיות<input name="tags" maxlength="80" placeholder="מבצע, חדש"></label>
        </div>
        <button class="btn btn-primary btn-block" type="submit">שיתוף</button>
      </form>`);

    let image = null;
    const fileInput = $('#postFile');
    $('#uploadBox').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files[0];
      if (!f) return;
      image = await resizeImage(f, 1080);
      $('#uploadPreview').innerHTML = `<img src="${image}" alt="">`;
      $('#artOptions').hidden = true;
    });
    $('#postForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const me = biz(state.me);
      const p = {
        id: uid('p'),
        businessId: me.id,
        caption: String(fd.get('caption')).trim(),
        price: String(fd.get('price')).trim(),
        tags: String(fd.get('tags')).split(/[,،\s]+/).map((t) => t.replace(/^#/, '').trim()).filter(Boolean),
        likes: 0,
        comments: [],
        createdAt: Date.now(),
      };
      if (image) p.image = image;
      else p.art = { emoji: fd.get('artEmoji'), bg: me.color, title: String(fd.get('artTitle')).trim() };
      state.posts.push(p);
      save();
      closeModal();
      toast('הפוסט פורסם 🎉');
      if (location.hash === `#/b/${me.id}`) render(); else location.hash = `#/b/${me.id}`;
    });
  }

  // ---------- Post modal (from grid) ----------
  function openPost(id) {
    const p = post(id);
    if (!p) return;
    const b = biz(p.businessId);
    const isMine = p.businessId === state.me;
    openModal(`
      <div class="post-modal" data-post="${p.id}">
        <div class="post-media" data-action="dbl-like">${mediaHtml(p)}${p.price ? `<span class="price-tag">${esc(p.price)}</span>` : ''}<span class="heart-burst">❤️</span></div>
        <div class="post-side">
          <header class="post-head">
            <a href="#/b/${b.id}" class="post-biz" data-close>${avatarHtml(b, 'sm')}<span><strong>${esc(b.name)}</strong>${verifiedBadge(b)}<small>${timeAgo(p.createdAt)}</small></span></a>
            ${isMine ? '<button class="btn btn-sm btn-danger-ghost" data-action="delete-post">מחיקה</button>' : ''}
          </header>
          <div class="post-thread">
            <p class="caption">${nl2br(p.caption)}</p>
            ${p.tags?.length ? `<p class="tags">${p.tags.map((t) => `#${esc(t)}`).join(' ')}</p>` : ''}
            <div id="commentList">${commentsHtml(p)}</div>
          </div>
          <div class="post-actions">
            <button class="icon-btn ${state.liked[p.id] ? 'liked' : ''}" data-action="like">${state.liked[p.id] ? '❤️' : '🤍'}</button>
            <button class="icon-btn" data-action="share">📤</button>
            <span class="spacer"></span>
            <button class="icon-btn" data-action="save">${state.saved[p.id] ? '🔖' : '📑'}</button>
          </div>
          <div class="likes">${fmt(p.likes + (state.liked[p.id] ? 1 : 0))} לייקים</div>
          ${commentFormHtml()}
        </div>
      </div>`, { wide: true, onClose: () => refreshInPlace() });
    bindCommentForm(p);
  }

  function commentsHtml(p) {
    return p.comments.length
      ? p.comments.map((c) => `<p class="comment"><strong>${esc(c.user)}</strong> ${esc(c.text)}</p>`).join('')
      : '<p class="muted">אין עדיין תגובות. היו הראשונים!</p>';
  }
  const commentFormHtml = () => `
    <form class="comment-form" id="commentForm">
      <input name="text" placeholder="הוספת תגובה..." maxlength="300" autocomplete="off" required>
      <button class="link-btn" type="submit">פרסום</button>
    </form>`;

  function bindCommentForm(p) {
    $('#commentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = e.target.elements.text;
      const text = input.value.trim();
      if (!text) return;
      const me = state.me && biz(state.me);
      p.comments.push({ user: me ? me.name : 'אורח/ת', text });
      save();
      input.value = '';
      $('#commentList').innerHTML = commentsHtml(p);
    });
  }

  function openComments(id) {
    const p = post(id);
    openModal(`
      <h2>תגובות</h2>
      <div id="commentList" class="comment-scroll">${commentsHtml(p)}</div>
      ${commentFormHtml()}`, { onClose: () => refreshInPlace() });
    bindCommentForm(p);
    $('#commentForm input').focus();
  }

  // ---------- Stories ----------
  function openStory(bizId) {
    const order = [...document.querySelectorAll('.story')].map((el) => el.dataset.biz);
    let idx = order.indexOf(bizId);
    let timer;
    const show = () => {
      clearTimeout(timer);
      const id = order[idx];
      const b = biz(id);
      const p = postsOf(id)[0];
      if (!b || !p) { closeModal(); return; }
      modalBody.innerHTML = `
        <div class="story-view">
          <div class="story-bar"><span class="story-progress"></span></div>
          <a href="#/b/${b.id}" class="story-head" data-close>${avatarHtml(b, 'sm')}<strong>${esc(b.name)}</strong><small>${timeAgo(p.createdAt)}</small></a>
          ${mediaHtml(p, 'story-media')}
          <p class="story-caption">${esc(p.caption.split('\n')[0])}</p>
          <button class="story-nav prev" data-story="prev" aria-label="הקודם"></button>
          <button class="story-nav next" data-story="next" aria-label="הבא"></button>
        </div>`;
      timer = setTimeout(next, 5000);
    };
    const next = () => { if (++idx >= order.length) closeModal(); else show(); };
    const prev = () => { idx = Math.max(0, idx - 1); show(); };
    const onClick = (e) => {
      const d = e.target.closest('[data-story]')?.dataset.story;
      if (d === 'next') next();
      if (d === 'prev') prev();
    };
    openModal('', { onClose: () => { clearTimeout(timer); modalBody.removeEventListener('click', onClick); modal.querySelector('.modal-card').classList.remove('story-card'); } });
    modal.querySelector('.modal-card').classList.add('story-card');
    modalBody.addEventListener('click', onClick);
    show();
  }

  // ---------- Global actions ----------
  function refreshInPlace() {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  function updatePostUI(p) {
    // עדכון כל המופעים של הפוסט בעמוד ובמודאל בלי לרנדר הכל מחדש
    document.querySelectorAll(`[data-post="${p.id}"]`).forEach((root) => {
      const liked = !!state.liked[p.id];
      const likeBtn = root.querySelector('[data-action="like"]');
      if (likeBtn) { likeBtn.textContent = liked ? '❤️' : '🤍'; likeBtn.classList.toggle('liked', liked); }
      const saveBtn = root.querySelector('[data-action="save"]');
      if (saveBtn) saveBtn.textContent = state.saved[p.id] ? '🔖' : '📑';
      const likesEl = root.querySelector('.likes');
      if (likesEl) likesEl.textContent = `${fmt(p.likes + (liked ? 1 : 0))} לייקים`;
    });
  }

  function toggleLike(p, forceOn = false) {
    if (forceOn && state.liked[p.id]) return;
    if (state.liked[p.id]) delete state.liked[p.id]; else state.liked[p.id] = true;
    save();
    updatePostUI(p);
  }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const postEl = el.closest('[data-post]');
    const p = postEl && post(postEl.dataset.post);

    switch (action) {
      case 'like': toggleLike(p); break;
      case 'save':
        if (state.saved[p.id]) delete state.saved[p.id]; else state.saved[p.id] = true;
        save();
        updatePostUI(p);
        toast(state.saved[p.id] ? 'נשמר בשמורים 🔖' : 'הוסר מהשמורים');
        break;
      case 'comments': openComments(p.id); break;
      case 'share': {
        const url = `${location.origin}${location.pathname}#/b/${p.businessId}`;
        try {
          if (navigator.share) await navigator.share({ title: biz(p.businessId).name, text: p.caption, url });
          else { await navigator.clipboard.writeText(url); toast('הקישור הועתק 📋'); }
        } catch (err) { /* user cancelled */ }
        break;
      }
      case 'follow': {
        const id = el.dataset.biz;
        if (state.following[id]) delete state.following[id]; else state.following[id] = true;
        save();
        toast(state.following[id] ? `את/ה עוקב/ת אחרי ${biz(id).name}` : 'המעקב בוטל');
        refreshInPlace();
        break;
      }
      case 'open-post': openPost(el.dataset.post); break;
      case 'story': openStory(el.dataset.biz); break;
      case 'create': openCreate(); break;
      case 'edit-profile': {
        const me = biz(state.me);
        openModal(`<h2>עריכת פרופיל</h2>${profileForm(me)}`);
        bindProfileForm($('#profileForm'), me);
        break;
      }
      case 'logout':
        if (confirm('לצאת מהפרופיל העסקי? הפרופיל והפוסטים יישארו שמורים במרום.')) {
          state.me = null;
          save();
          closeModal();
          location.hash = '#/';
        }
        break;
      case 'delete-post':
        if (confirm('למחוק את הפוסט?')) {
          state.posts = state.posts.filter((x) => x.id !== p.id);
          save();
          closeModal();
          toast('הפוסט נמחק');
        }
        break;
    }
  });

  // לייק בלחיצה כפולה על התמונה
  document.addEventListener('dblclick', (e) => {
    const media = e.target.closest('[data-action="dbl-like"]');
    if (!media) return;
    const p = post(media.closest('[data-post]').dataset.post);
    toggleLike(p, true);
    const heart = media.querySelector('.heart-burst');
    heart.classList.remove('show');
    void heart.offsetWidth;
    heart.classList.add('show');
  });

  $('#createBtn').addEventListener('click', openCreate);
  $('#createBtnMobile').addEventListener('click', openCreate);

  // ---------- Search ----------
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { searchResults.hidden = true; return; }
    const bizHits = state.businesses.filter((b) =>
      [b.name, b.handle, b.city, catById[b.category]?.name].join(' ').toLowerCase().includes(q)).slice(0, 6);
    const catHits = CATS.filter((c) => c.name.includes(q)).slice(0, 3);
    searchResults.innerHTML = `
      ${bizHits.map((b) => `<a href="#/b/${b.id}" class="sr-item">${avatarHtml(b, 'sm')}<span><strong>${esc(b.name)}</strong><small>${esc(catById[b.category]?.name)} · ${esc(b.city)}</small></span></a>`).join('')}
      ${catHits.map((c) => `<a href="#/explore?cat=${c.id}" class="sr-item"><span class="avatar avatar-sm cat-av">${c.emoji}</span><span><strong>${esc(c.name)}</strong><small>קטגוריה</small></span></a>`).join('')}
      <a href="#/explore?q=${encodeURIComponent(searchInput.value.trim())}" class="sr-item sr-all">🔍 חיפוש "${esc(searchInput.value.trim())}" בכל הפוסטים</a>`;
    searchResults.hidden = false;
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') location.hash = `#/explore?q=${encodeURIComponent(searchInput.value.trim())}`;
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search')) searchResults.hidden = true;
    else if (e.target.closest('.sr-item')) { searchResults.hidden = true; searchInput.value = ''; }
  });

  // ---------- Router ----------
  function render() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, query] = hash.split('?');
    const params = new URLSearchParams(query || '');
    const parts = path.split('/').filter(Boolean);
    let nav = 'home';

    if (parts[0] === 'explore') { nav = 'explore'; viewExplore(params); }
    else if (parts[0] === 'b' && parts[1]) { nav = parts[1] === state.me ? 'me' : ''; viewBusiness(parts[1]); }
    else if (parts[0] === 'saved') { nav = 'saved'; viewSaved(); }
    else if (parts[0] === 'me') { nav = 'me'; viewMe(); }
    else viewHome();

    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === nav));
    const me = state.me && biz(state.me);
    $('#navAvatar').innerHTML = me ? avatarHtml(me, 'xs') : '👤';
  }

  window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); });
  render();
})();
