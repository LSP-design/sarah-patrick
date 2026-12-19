/* Step 1: the public site reads editable copy from one GitHub-backed file. */
(async function loadSiteContent() {
  const selectors = {
    'hero.kicker': ['.hero-kicker'],
    'hero.coupleNames': ['.hero-title'],
    'hero.date': ['.hero-date', '.footer-link:nth-of-type(1)'],
    'hero.venue': ['.hero-details span:first-child', '.footer-link:nth-of-type(2)', '#page-schedule .section-title'],
    'hero.city': ['.hero-details span:last-child'],
    'hero.invitation': ['.hero-invitation'],
    'hero.reservationButton': ['.hero-action', '#section-reserve .btn-primary'],
    'home.venueKicker': ['#section-schedule .section-kicker'],
    'home.venueTitle': ['#section-schedule .section-title'],
    'home.venueButton': ['#section-schedule .btn-outline'],
    'home.storyKicker': ['#section-story .section-kicker'],
    'home.storyTitle': ['#section-story .section-title'],
    'home.storyButton': ['#section-story .story-discover'],
    'home.programmeKicker': ['#section-programme .section-kicker'],
    'home.programmeTitle': ['#section-programme .section-title'],
    'home.programmeButton': ['#section-programme .btn-outline'],
    'home.reservationKicker': ['#section-reserve .section-kicker'],
    'home.reservationTitle': ['#section-reserve .section-title'],
    'home.reservationButton': ['#section-reserve .btn-primary'],
    'home.giftKicker': ['#section-gifts .section-kicker'],
    'home.giftTitle': ['#section-gifts .section-title'],
    'home.giftButton': ['#section-gifts .btn-outline'],
    'home.contactKicker': ['#section-contact .section-kicker'],
    'home.contactTitle': ['#section-contact .section-title'],
    'home.contactButton': ['#section-contact .btn-outline'],
    'overlays.storyKicker': ['#notre-histoire .section-kicker'],
    'overlays.storyTitle': ['#storyOverlayTitle'],
    'overlays.storyVerse': ['.story-verse'],
    'overlays.venueKicker': ['#venueOverlay .section-kicker'],
    'overlays.venueTitle': ['#venueOverlayTitle'],
    'overlays.venuePracticalKicker': ['#venueOverlay .menu-detail-card .section-kicker'],
    'overlays.venuePracticalTitle': ['#venuePracticalTitle'],
    'overlays.reservationKicker': ['#rsvpOverlay .section-kicker'],
    'overlays.reservationTitle': ['#rsvpTitle'],
    'overlays.reservationStepOneTitle': ['#reservationStepOne'],
    'overlays.reservationStepTwoTitle': ['#reservationStepTwo'],
    'reservation.bookingLabel': ['.reservation-form-link'],
    'overlays.programmeTitle': ['#programmeTitle'],
    'overlays.programmeIntro': ['.programme-intro'],
    'overlays.giftsKicker': ['#giftsOverlay .section-kicker'],
    'overlays.giftsTitle': ['#giftsTitle'],
    'overlays.contactKicker': ['#contactOverlay .section-kicker'],
    'overlays.contactTitle': ['#contactTitle']
  };
  try {
    const response = await fetch('/content/site-content.json', { cache: 'no-store' });
    if (!response.ok) return;
    const content = await response.json();
    const imageSelectors = {
      homeVenue: ['.venue-exterior', '#venueOverlay .menu-detail-image img'],
      homeStory: ['.story-preview-photo'],
      programme: ['.home-programme-image', '.programme-cover'],
      reservation: ['.home-reservation-image', '#rsvpOverlay .menu-detail-image img'],
      gifts: ['.home-gift-image', '#giftsOverlay .menu-detail-image img'],
      contact: ['.home-contact-image', '#contactOverlay .menu-detail-image img'],
      storyTopLeft: ['.story-photo-left img'],
      storyTopRight: ['.story-photo-right img'],
      storyBottomLeft: ['.story-photo-bottom-left img'],
      storyBottomRight: ['.story-photo-bottom-right img']
    };
    Object.entries(imageSelectors).forEach(([key, targets]) => targets.forEach(selector => document.querySelectorAll(selector).forEach(image => { if (content.images?.[key]) image.src = content.images[key]; })));
    if (content.hero?.images?.venue) document.documentElement.style.setProperty('--hero-venue-image', `url('${content.hero.images.venue}')`);
    if (content.hero?.images?.couple) document.documentElement.style.setProperty('--hero-couple-image', `url('${content.hero.images.couple}')`);
    if (content.theme) Object.entries(content.theme).forEach(([key, value]) => document.documentElement.style.setProperty(`--site-${key}`, value));
    if (content.links) { const linkMap = { reservationForm: '.reservation-form-link', giftEmail: '#giftsOverlay .menu-email', contactEmail: '#contactOverlay .menu-email' }; Object.entries(linkMap).forEach(([key, selector]) => document.querySelectorAll(selector).forEach(link => { if (content.links[key]) link.href = content.links[key]; })); }
    for (const [path, targets] of Object.entries(selectors)) {
      const value = path.split('.').reduce((node, key) => node?.[key], content);
      if (typeof value !== 'string') continue;
      targets.forEach(selector => document.querySelectorAll(selector).forEach(element => { element.textContent = value; }));
    }
    const programmeItems = content.programme?.items || [];
    programmeItems.forEach((item, index) => {
      const row = document.querySelectorAll('.programme-timeline li')[index];
      if (!row) return;
      const time = row.querySelector('time');
      const title = row.querySelector('h3');
      const description = row.querySelector('p');
      if (time) time.textContent = item.time;
      if (title) title.textContent = item.title;
      if (description) description.textContent = item.description;
    });
    const setMany = (selectors, values, html = false) => {
      const elements = document.querySelectorAll(selectors);
      values.forEach((value, index) => { if (elements[index]) elements[index][html ? 'innerHTML' : 'textContent'] = value; });
    };
    setMany('#notre-histoire > p:not(.section-kicker):not(.story-lead):not(.story-verse):not(.story-rule)', content.story?.paragraphs || [], true);
    setMany('#venueOverlay .venue-introduction > p', content.venue?.paragraphs || [], true);
    setMany('#venueOverlay .menu-detail-list dd', content.venue?.details || []);
    setMany('#venueOverlay .menu-detail-list dt', content.venue?.detailLabels || []);
    if (content.venue?.note) document.querySelector('#venueOverlay .menu-detail-note').innerHTML = content.venue.note;
    if (content.reservation?.description) document.querySelector('#rsvpDescription').innerHTML = content.reservation.description;
    if (content.reservation?.price) document.querySelector('#rsvpOverlay .rsvp-price').innerHTML = content.reservation.price;
    if (content.reservation?.deadline) document.querySelector('#rsvpOverlay .menu-detail-copy > p:nth-child(3)').innerHTML = content.reservation.deadline;
    if (content.reservation?.stepOneCopy) document.querySelector('#reservationStepOne + p')?.replaceChildren(document.createTextNode(content.reservation.stepOneCopy));
    if (content.reservation?.stepTwoCopy) { const step = document.querySelector('#reservationStepTwo + p'); if (step) step.textContent = content.reservation.stepTwoCopy.replace(/&nbsp;/g, '\u00a0'); }
    if (content.reservation?.paymentOr) document.querySelector('.payment-or').innerHTML = content.reservation.paymentOr;
    if (content.reservation?.cardPaymentUrl) { const cardLink = document.querySelector('.payment-or .detail-link-placeholder, .payment-or a'); if (cardLink) { const link = document.createElement('a'); link.href = content.reservation.cardPaymentUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'ICI'; link.className = 'pay-link'; cardLink.replaceWith(link); } }
    if (content.reservation?.email) { const link = document.querySelector('#reservationStepTwo ~ .menu-email'); if (link) { link.textContent = content.reservation.email; link.href = `mailto:${content.reservation.email}`; } }
    setMany('#giftsOverlay .menu-detail-copy > p', content.gifts?.paragraphs?.slice(0, 3) || [], true);
    const giftThanks = document.querySelector('#giftsOverlay .menu-thank-you'); if (giftThanks && content.gifts?.paragraphs?.[3]) giftThanks.innerHTML = content.gifts.paragraphs[3];
    if (content.gifts?.email) { const link = document.querySelector('#giftsOverlay .menu-email'); if (link) { link.textContent = content.gifts.email; link.href = `mailto:${content.gifts.email}`; } }
    if (content.links?.giftPaymentUrl) { const row = document.querySelector('.gift-payment-or'); const slot = row?.querySelector('.detail-link-placeholder'); if (row && slot) { const link = document.createElement('a'); link.href = content.links.giftPaymentUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = content.gifts?.giftLabel || 'Contribuer'; link.className = 'pay-link'; slot.replaceWith(link); row.hidden = false; } }
    if (content.contact?.intro) document.querySelector('#contactOverlay .menu-detail-copy > p:first-child').innerHTML = content.contact.intro;
    if (content.contact?.email) { const link = document.querySelector('#contactOverlay .menu-email'); if (link) { link.innerHTML = content.contact.email; link.href = `mailto:${content.contact.email.replace('&amp;', '&')}`; } }
    if (content.contact?.thanks) document.querySelector('#contactOverlay .menu-thank-you').innerHTML = content.contact.thanks;
    setMany('.nav-link', content.hero?.navigation || []);
    setMany('.site-footer .footer-link, .site-footer .footer-brand', content.hero?.footer || []);
    if (new URLSearchParams(location.search).get('editor') === '1') enableVisualEditor(content);
  } catch (_) {
    // The hard-coded HTML remains the safe fallback if the content file is unavailable.
  }
})();

const RICH_TEXT_KEYS = [
  /^story\.paragraphs\.\d+$/, /^venue\.paragraphs\.\d+$/, /^gifts\.paragraphs\.\d+$/,
  'venue.note', 'reservation.description', 'reservation.price', 'reservation.deadline', 'reservation.paymentOr',
  'contact.intro', 'contact.thanks'
];
function isRichTextKey(key) { return RICH_TEXT_KEYS.some(entry => entry instanceof RegExp ? entry.test(key) : entry === key); }
const RICH_SAFE_COLOR = /^color:\s*(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))\s*;?$/i;
function sanitizeRichHtml(html) {
  const container = document.createElement('div');
  container.innerHTML = html;
  const allowed = { STRONG: [], B: [], EM: [], I: [], U: [], BR: [], A: ['href'], UL: [], OL: [], LI: [], SPAN: ['style'] };
  (function clean(node) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE || !(child.tagName in allowed)) {
        const text = document.createTextNode(child.textContent || '');
        child.replaceWith(text);
        return;
      }
      [...child.attributes].forEach(attr => {
        if (!allowed[child.tagName].includes(attr.name)) return child.removeAttribute(attr.name);
        if (attr.name === 'style' && !RICH_SAFE_COLOR.test(attr.value.trim())) child.removeAttribute('style');
      });
      if (child.tagName === 'SPAN' && !child.getAttribute('style')) { child.replaceWith(...child.childNodes); return clean(node); }
      clean(child);
    });
  })(container);
  return container.innerHTML;
}
function setupRichTextToolbar() {
  if (document.getElementById('richTextToolbar')) return document.getElementById('richTextToolbar');
  const toolbar = document.createElement('div');
  toolbar.id = 'richTextToolbar';
  toolbar.style.cssText = 'position:fixed;z-index:9999;display:none;align-items:center;gap:2px;padding:4px;background:#202018;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.35);flex-wrap:wrap;max-width:min(320px,calc(100vw - 16px));';
  const btnStyle = 'width:30px;height:30px;border:0;border-radius:5px;background:transparent;color:#fff;cursor:pointer;font-size:14px;';
  const sep = () => { const s = document.createElement('span'); s.style.cssText = 'width:1px;height:20px;background:rgba(255,255,255,.2);margin:0 2px;'; return s; };
  toolbar.innerHTML = `
    <button type="button" data-cmd="bold" style="${btnStyle}font-weight:700;">G</button>
    <button type="button" data-cmd="italic" style="${btnStyle}font-style:italic;">I</button>
    <button type="button" data-cmd="underline" style="${btnStyle}text-decoration:underline;">S</button>
    <button type="button" data-cmd="link" style="${btnStyle}">🔗</button>
  `;
  toolbar.appendChild(sep());
  [['#c9a84c','Doré'], ['#42533f','Vert'], ['#202018','Texte']].forEach(([color, label]) => {
    const swatch = document.createElement('button');
    swatch.type = 'button'; swatch.dataset.cmd = 'color'; swatch.dataset.color = color; swatch.title = label;
    swatch.style.cssText = `${btnStyle}background:${color};border:2px solid rgba(255,255,255,.4);`;
    toolbar.appendChild(swatch);
  });
  toolbar.appendChild(sep());
  const list = document.createElement('div');
  list.innerHTML = `
    <button type="button" data-cmd="ul" style="${btnStyle}">•≡</button>
    <button type="button" data-cmd="ol" style="${btnStyle}">1≡</button>
    <button type="button" data-cmd="clear" style="${btnStyle}">⨯</button>
  `;
  toolbar.appendChild(list);
  document.body.appendChild(toolbar);
  let activeElement = null;
  let hideTimer = null;
  const positionNear = rect => {
    toolbar.style.display = 'flex';
    const toolbarWidth = toolbar.getBoundingClientRect().width || 300;
    const toolbarHeight = toolbar.getBoundingClientRect().height || 40;
    const maxLeft = Math.max(8, window.innerWidth - toolbarWidth - 8);
    toolbar.style.left = `${Math.min(maxLeft, Math.max(8, rect.left + rect.width / 2 - toolbarWidth / 2))}px`;
    const topAbove = rect.top - toolbarHeight - 10;
    const maxTop = Math.max(8, window.innerHeight - toolbarHeight - 8);
    toolbar.style.top = `${Math.min(maxTop, topAbove >= 8 ? topAbove : rect.bottom + 10)}px`;
  };
  toolbar.querySelectorAll('button').forEach(button => {
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
    button.addEventListener('click', () => {
      if (!activeElement) return;
      const cmd = button.dataset.cmd;
      if (cmd === 'link') { const url = window.prompt('Adresse du lien :', 'https://'); if (url) document.execCommand('createLink', false, url); }
      else if (cmd === 'color') document.execCommand('foreColor', false, button.dataset.color);
      else if (cmd === 'ul') document.execCommand('insertUnorderedList');
      else if (cmd === 'ol') document.execCommand('insertOrderedList');
      else if (cmd === 'clear') document.execCommand('removeFormat');
      else document.execCommand(cmd, false, null);
      activeElement.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  // Dragging a text selection is unreliable on mobile inside a nested iframe, so the toolbar
  // also shows (positioned near the top of the field) as soon as a rich field gets focus --
  // not only once a selection has actually been made.
  toolbar.focusElement = element => {
    window.clearTimeout(hideTimer);
    activeElement = element;
    positionNear(element.getBoundingClientRect());
  };
  toolbar.scheduleHide = () => {
    hideTimer = window.setTimeout(() => { toolbar.style.display = 'none'; activeElement = null; }, 180);
  };
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    const node = selection.anchorNode;
    const element = (node && (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement))?.closest('[data-editor-rich="1"]');
    if (!element) return;
    window.clearTimeout(hideTimer);
    activeElement = element;
    positionNear(selection.getRangeAt(0).getBoundingClientRect());
  });
  return toolbar;
}

function enableVisualEditor(content) {
  document.body.classList.add('visual-editor-mode');
  const richToolbar = setupRichTextToolbar();
  const frame = window.parent !== window;
  const entries = {
    'hero.kicker': '.hero-kicker', 'hero.coupleNames': '.hero-title', 'hero.date': '.hero-date', 'hero.venue': '.hero-details span:first-child', 'hero.city': '.hero-details span:last-child', 'hero.invitation': '.hero-invitation', 'hero.reservationButton': '.hero-action',
    'home.venueKicker': '#section-schedule .section-kicker', 'home.venueTitle': '#section-schedule .section-title', 'home.venueButton': '#section-schedule .btn-outline',
    'home.storyKicker': '#section-story .section-kicker', 'home.storyTitle': '#section-story .section-title', 'home.storyButton': '#section-story .story-discover',
    'home.programmeKicker': '#section-programme .section-kicker', 'home.programmeTitle': '#section-programme .section-title', 'home.programmeButton': '#section-programme .btn-outline',
    'home.reservationKicker': '#section-reserve .section-kicker', 'home.reservationTitle': '#section-reserve .section-title', 'home.reservationButton': '#section-reserve .btn-primary',
    'home.giftKicker': '#section-gifts .section-kicker', 'home.giftTitle': '#section-gifts .section-title', 'home.giftButton': '#section-gifts .btn-outline',
    'home.contactKicker': '#section-contact .section-kicker', 'home.contactTitle': '#section-contact .section-title', 'home.contactButton': '#section-contact .btn-outline',
    'overlays.storyKicker': '#notre-histoire .section-kicker', 'overlays.storyTitle': '#storyOverlayTitle',
    'overlays.storyVerse': '.story-verse', 'overlays.venueKicker': '#venueOverlay .section-kicker', 'overlays.venueTitle': '#venueOverlayTitle',
    'overlays.venuePracticalKicker': '#venueOverlay .menu-detail-card .section-kicker', 'overlays.venuePracticalTitle': '#venuePracticalTitle',
    'overlays.reservationKicker': '#rsvpOverlay .section-kicker', 'overlays.reservationTitle': '#rsvpTitle',
    'overlays.reservationStepOneTitle': '#reservationStepOne', 'overlays.reservationStepTwoTitle': '#reservationStepTwo',
    'overlays.programmeTitle': '#programmeTitle',
    'overlays.giftsKicker': '#giftsOverlay .section-kicker', 'overlays.giftsTitle': '#giftsTitle',
    'overlays.contactKicker': '#contactOverlay .section-kicker', 'overlays.contactTitle': '#contactTitle',
    'overlays.programmeIntro': '.programme-intro'
  };
  document.querySelectorAll('#notre-histoire > p:not(.section-kicker):not(.story-lead):not(.story-verse):not(.story-rule)').forEach((element, index) => entries[`story.paragraphs.${index}`] = `#notre-histoire > p:not(.section-kicker):not(.story-lead):not(.story-verse):not(.story-rule):nth-of-type(${index + 4})`);
  document.querySelectorAll('#venueOverlay .venue-introduction > p').forEach((_, index) => entries[`venue.paragraphs.${index}`] = `#venueOverlay .venue-introduction > p:nth-of-type(${index + 1})`);
  document.querySelectorAll('#venueOverlay .menu-detail-list dd').forEach((_, index) => entries[`venue.details.${index}`] = `#venueOverlay .menu-detail-list > div:nth-child(${index + 1}) dd`);
  document.querySelectorAll('#venueOverlay .menu-detail-list dt').forEach((_, index) => entries[`venue.detailLabels.${index}`] = `#venueOverlay .menu-detail-list > div:nth-child(${index + 1}) dt`);
  entries['venue.note'] = '#venueOverlay .menu-detail-note';
  entries['reservation.description'] = '#rsvpDescription'; entries['reservation.price'] = '#rsvpOverlay .rsvp-price'; entries['reservation.deadline'] = '#rsvpOverlay .menu-detail-copy > p:nth-child(3)';
  entries['reservation.stepOneCopy'] = '#reservationStepOne + p'; entries['reservation.stepTwoCopy'] = '#reservationStepTwo + p'; entries['reservation.paymentOr'] = '.payment-or';
  entries['reservation.bookingLabel'] = '.reservation-form-link';
  document.querySelectorAll('#giftsOverlay .menu-detail-copy > p').forEach((_, index) => entries[`gifts.paragraphs.${index}`] = `#giftsOverlay .menu-detail-copy > p:nth-of-type(${index + 1})`);
  entries['gifts.paragraphs.3'] = '#giftsOverlay .menu-thank-you'; entries['contact.intro'] = '#contactOverlay .menu-detail-copy > p:first-child'; entries['contact.thanks'] = '#contactOverlay .menu-thank-you';
  document.querySelectorAll('.programme-timeline li').forEach((_, index) => { entries[`programme.items.${index}.time`] = `.programme-timeline li:nth-child(${index + 1}) time`; entries[`programme.items.${index}.title`] = `.programme-timeline li:nth-child(${index + 1}) h3`; entries[`programme.items.${index}.description`] = `.programme-timeline li:nth-child(${index + 1}) p`; });
  document.querySelectorAll('.nav-link').forEach((_, index) => entries[`hero.navigation.${index}`] = `.nav-link:nth-of-type(${index + 1})`);
  document.querySelectorAll('.site-footer .footer-link, .site-footer .footer-brand').forEach((_, index) => entries[`hero.footer.${index}`] = `.site-footer > *:nth-child(${index + 1})`);
  entries['reservation.email'] = '#reservationStepTwo ~ .menu-email'; entries['gifts.email'] = '#giftsOverlay .menu-email'; entries['contact.email'] = '#contactOverlay .menu-email';
  Object.entries(entries).forEach(([key, selector]) => document.querySelectorAll(selector).forEach(element => {
    const actionButton = element.matches('button, .nav-link, .footer-link, .footer-brand');
    const rich = !actionButton && isRichTextKey(key);
    element.contentEditable = actionButton ? 'false' : 'true'; element.dataset.editorKey = key; element.title = actionButton ? 'Cliquer pour ouvrir · double-cliquer pour modifier' : (rich ? `Modifier : ${key} · sélectionnez du texte pour le mettre en gras, italique ou ajouter un lien` : `Modifier : ${key}`);
    if (rich) {
      element.dataset.editorRich = '1';
      element.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); document.execCommand('insertLineBreak'); } });
      element.addEventListener('input', () => frame && window.parent.postMessage({ type: 'site-edit', key, value: element.innerHTML }, 'https://admin.patrick-sarah.com'));
      element.addEventListener('focus', () => richToolbar.focusElement(element));
      element.addEventListener('blur', () => { richToolbar.scheduleHide(); const clean = sanitizeRichHtml(element.innerHTML); if (clean !== element.innerHTML) element.innerHTML = clean; frame && window.parent.postMessage({ type: 'site-edit', key, value: clean }, 'https://admin.patrick-sarah.com'); });
    } else {
      element.addEventListener('input', () => frame && window.parent.postMessage({ type: 'site-edit', key, value: element.textContent }, 'https://admin.patrick-sarah.com'));
    }
    if (actionButton) {
      let clickTimer = null;
      let editing = false;
      element.addEventListener('click', event => {
        if (element.dataset.editorPass === '1') return;
        if (editing) { event.stopPropagation(); return; }
        event.preventDefault(); event.stopImmediatePropagation();
        window.clearTimeout(clickTimer);
        clickTimer = window.setTimeout(() => { element.dataset.editorPass = '1'; element.click(); delete element.dataset.editorPass; }, 280);
      }, true);
      element.addEventListener('dblclick', event => {
        event.preventDefault(); event.stopImmediatePropagation(); window.clearTimeout(clickTimer);
        editing = true; element.contentEditable = 'true'; element.focus();
        const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents(element); selection.removeAllRanges(); selection.addRange(range);
        element.title = 'Modification en cours · appuyer ailleurs pour terminer';
      }, true);
      element.addEventListener('blur', () => { if (editing) { editing = false; element.contentEditable = 'false'; element.title = 'Cliquer pour ouvrir · double-cliquer pour modifier'; } });
      if (element.matches('.nav-link')) {
        // The side menu normally activates a link on pointerup (for fast touch response),
        // which would navigate before our click/dblclick debounce gets a chance to run.
        ['pointerdown', 'pointerup'].forEach(type => element.addEventListener(type, event => event.stopPropagation()));
      }
    } else {
      // Keep the native focus behavior so text editing works on touch devices.
      // Links (e.g. mailto: addresses) still need their default action blocked, or clicking to edit would also open the mail app.
      element.addEventListener('click', event => { if (element.tagName === 'A') event.preventDefault(); event.stopPropagation(); });
    }
  }));
  const photoEntries = { homeVenue: '.venue-exterior', homeStory: '.story-preview-photo', programme: '.home-programme-image', reservation: '.home-reservation-image', gifts: '.home-gift-image', contact: '.home-contact-image', storyTopLeft: '.story-photo-left img', storyTopRight: '.story-photo-right img', storyBottomLeft: '.story-photo-bottom-left img', storyBottomRight: '.story-photo-bottom-right img' };
  Object.entries(photoEntries).forEach(([key, selector]) => document.querySelectorAll(selector).forEach(image => {
    image.dataset.editorPhoto = key; image.title = 'Cliquer pour remplacer cette photo';
    image.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); if (frame) window.parent.postMessage({ type: 'site-photo-edit', key }, 'https://admin.patrick-sarah.com'); });
  }));
  const linkEntries = { reservationForm: '.reservation-form-link' };
  Object.entries(linkEntries).forEach(([key, selector]) => document.querySelectorAll(selector).forEach(link => { link.dataset.editorLink = key; link.title = 'Cliquer pour modifier ce lien'; link.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); const value = window.prompt('Nouvelle adresse du lien :', link.href); if (value) { link.href = value; window.parent.postMessage({ type: 'site-link-edit', key, value }, 'https://admin.patrick-sarah.com'); } }); }));
  const backgroundPhotoEntries = { heroCouple: '.hero-couple' };
  Object.entries(backgroundPhotoEntries).forEach(([key, selector]) => document.querySelectorAll(selector).forEach(element => {
    element.dataset.editorPhoto = key; element.title = 'Cliquer pour remplacer cette photo';
    element.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); if (frame) window.parent.postMessage({ type: 'site-photo-edit', key }, 'https://admin.patrick-sarah.com'); });
  }));
  window.addEventListener('message', event => {
    if (event.origin !== 'https://admin.patrick-sarah.com' || event.data?.type !== 'site-photo-preview') return;
    if (photoEntries[event.data.key]) document.querySelectorAll(photoEntries[event.data.key]).forEach(image => { image.src = event.data.url; });
    if (backgroundPhotoEntries[event.data.key]) document.querySelectorAll(backgroundPhotoEntries[event.data.key]).forEach(el => { el.style.backgroundImage = `url('${event.data.url}')`; });
  });
}
