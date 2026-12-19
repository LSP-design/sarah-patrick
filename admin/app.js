import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');
const pageTitle = document.getElementById('pageTitle');
const toast = document.getElementById('toast');
const authGate = document.getElementById('authGate');
const authForm = document.getElementById('authForm');
const authButton = document.getElementById('authButton');
const authCopy = document.getElementById('authCopy');
const authStatus = document.getElementById('authStatus');
const titles = { dashboard: 'Bonjour Sarah & Patrick', 'visual-editor': 'Éditeur visuel', site: 'Contenu du site', rsvps: 'Réservations', payments: 'Paiements & contributions', photos: 'Photos', settings: 'Paramètres' };
const configured = SUPABASE_URL.startsWith('https://') && SUPABASE_PUBLISHABLE_KEY.length > 20;
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
const visualDraft = {};
const visualPhotoDraft = {};
const visualLinkDraft = {};

const ONBOARDING_KEY = 'spAdminOnboardingSeen_v1';
const onboardingOverlay = document.getElementById('onboardingOverlay');
const onboardingStepsEl = document.getElementById('onboardingSteps');
const onboardingIndicator = document.getElementById('onboardingStepIndicator');
const onboardingNext = document.getElementById('onboardingNext');
const onboardingSkip = document.getElementById('onboardingSkip');
const draftCountEl = document.getElementById('draftCount');
const onboardingStepsData = [
  { title: 'Bienvenue 👋', body: 'Cet aperçu affiche votre site en direct. Vous modifiez ici exactement ce que verront vos invités.' },
  { title: 'Modifier un texte', body: 'Survolez un texte dans l’aperçu : un contour doré apparaît. Cliquez dessus et écrivez directement. Pour un bouton, double-cliquez pour le modifier.' },
  { title: 'Changer une photo', body: 'Cliquez sur n’importe quelle photo entourée en doré pour choisir une nouvelle image depuis votre appareil.' },
  { title: 'Mettre en forme une description', body: 'Dans les longs textes (descriptions, notes), sélectionnez des mots avec votre souris : une petite barre apparaît pour les mettre en gras, en italique, souligné, en couleur ou en liste à puces.' },
  { title: 'Publier vos changements', body: 'Chaque modification reste en brouillon : rien ne change pour vos invités tant que vous n’avez pas cliqué sur « Mettre en ligne », en haut de cette page.' }
];
let onboardingIndex = 0;
function renderOnboardingStep() {
  const step = onboardingStepsData[onboardingIndex];
  onboardingStepsEl.innerHTML = `<div class="onboarding-step"><h3>${step.title}</h3><p>${step.body}</p></div><div class="onboarding-dots">${onboardingStepsData.map((_, i) => `<span class="${i === onboardingIndex ? 'active' : ''}"></span>`).join('')}</div>`;
  onboardingIndicator.textContent = `${onboardingIndex + 1} / ${onboardingStepsData.length}`;
  onboardingNext.textContent = onboardingIndex === onboardingStepsData.length - 1 ? 'Commencer' : 'Suivant';
}
function openOnboarding() { onboardingIndex = 0; renderOnboardingStep(); onboardingOverlay.hidden = false; }
function closeOnboarding() { onboardingOverlay.hidden = true; try { window.localStorage.setItem(ONBOARDING_KEY, '1'); } catch (_) {} }
onboardingNext.addEventListener('click', () => { if (onboardingIndex < onboardingStepsData.length - 1) { onboardingIndex += 1; renderOnboardingStep(); } else closeOnboarding(); });
onboardingSkip.addEventListener('click', closeOnboarding);
document.getElementById('replayTutorial').addEventListener('click', openOnboarding);
function maybeOpenOnboarding() { let seen = true; try { seen = !!window.localStorage.getItem(ONBOARDING_KEY); } catch (_) {} if (!seen) openOnboarding(); }
function updateDraftCount() {
  const count = Object.keys(visualDraft).length + Object.keys(visualPhotoDraft).length + Object.keys(visualLinkDraft).length;
  if (draftCountEl) { draftCountEl.hidden = count === 0; draftCountEl.textContent = String(count); }
}
window.addEventListener('beforeunload', event => { if (Object.keys(visualDraft).length + Object.keys(visualPhotoDraft).length + Object.keys(visualLinkDraft).length > 0) { event.preventDefault(); event.returnValue = ''; } });

function showView(id) { views.forEach(view => view.classList.toggle('active', view.id === id)); navItems.forEach(item => item.classList.toggle('active', item.dataset.view === id)); pageTitle.textContent = titles[id]; document.querySelector('.sidebar').classList.remove('open'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function notify(message) { toast.textContent = message; toast.classList.add('show'); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => toast.classList.remove('show'), 3600); }
function setField(name, value) { const field = document.querySelector(`[name="${name}"]`); if (field && value != null) field.value = value; }
function setGitHubField(name, value) { const field = document.querySelector(`[name="${name}"]`); if (field && value != null) field.value = value; }
async function loadGitHubContent() {
  const response = await fetch('/api/github/content');
  if (!response.ok) return;
  const content = await response.json();
  setGitHubField('homeVenueTitle', content.home?.venueTitle); setGitHubField('homeVenueButton', content.home?.venueButton);
  setGitHubField('homeStoryTitle', content.home?.storyTitle); setGitHubField('homeStoryButton', content.home?.storyButton);
  setGitHubField('homeProgrammeTitle', content.home?.programmeTitle); setGitHubField('homeProgrammeButton', content.home?.programmeButton);
  setGitHubField('homeReservationTitle', content.home?.reservationTitle); setGitHubField('homeGiftTitle', content.home?.giftTitle); setGitHubField('homeContactTitle', content.home?.contactTitle);
  setGitHubField('programmeIntro', content.overlays?.programmeIntro); setGitHubField('venueOverlayTitle', content.overlays?.venueTitle); setGitHubField('reservationOverlayTitle', content.overlays?.reservationTitle); setGitHubField('programmeOverlayTitle', content.overlays?.programmeTitle); setGitHubField('giftsOverlayTitle', content.overlays?.giftsTitle);
  setGitHubField('themePaper', content.theme?.paper); setGitHubField('themeGreen', content.theme?.green); setGitHubField('themeGold', content.theme?.gold);
  document.getElementById('cardPaymentUrl').value = content.reservation?.cardPaymentUrl || '';
  document.getElementById('bookingUrl').value = content.links?.reservationForm || '';
  document.getElementById('giftUrl').value = content.links?.giftPaymentUrl || '';
  if (content.reservation?.bookingLabel) document.getElementById('bookingLabel').value = content.reservation.bookingLabel;
  if (content.gifts?.giftLabel) document.getElementById('giftLabel').value = content.gifts.giftLabel;
  renderAdvancedFields(content);
}
function renderAdvancedFields(content) {
  const root = document.getElementById('advancedContentFields'); if (!root) return;
  const fields = [];
  const add = (key, label, value) => fields.push({ key, label, value: value || '' });
  (content.story?.paragraphs || []).forEach((value, i) => add(`story.paragraphs.${i}`, `Notre histoire — paragraphe ${i + 1}`, value));
  (content.venue?.paragraphs || []).forEach((value, i) => add(`venue.paragraphs.${i}`, `Lieu — paragraphe ${i + 1}`, value));
  (content.venue?.detailLabels || []).forEach((value, i) => add(`venue.detailLabels.${i}`, `Lieu — étiquette ${i + 1}`, value));
  (content.venue?.details || []).forEach((value, i) => add(`venue.details.${i}`, `Lieu — détail pratique ${i + 1}`, value));
  add('venue.note', 'Lieu — conseil', content.venue?.note);
  ['description','price','deadline','stepOneCopy','stepTwoCopy','paymentOr','email'].forEach(key => add(`reservation.${key}`, `Réservation — ${key}`, content.reservation?.[key]));
  (content.gifts?.paragraphs || []).forEach((value, i) => add(`gifts.paragraphs.${i}`, `Cadeaux — paragraphe ${i + 1}`, value)); add('gifts.email', 'Cadeaux — courriel', content.gifts?.email);
  ['intro','email','thanks'].forEach(key => add(`contact.${key}`, `Contact — ${key}`, content.contact?.[key]));
  (content.programme?.items || []).forEach((item, i) => { add(`programme.items.${i}.time`, `Programme ${i + 1} — heure`, item.time); add(`programme.items.${i}.title`, `Programme ${i + 1} — titre`, item.title); add(`programme.items.${i}.description`, `Programme ${i + 1} — description`, item.description); });
  root.innerHTML = fields.map(field => `<label>${field.label}<textarea rows="2" data-advanced-key="${field.key}">${field.value}</textarea></label>`).join('');
}
function setAdvancedValue(target, key, value) {
  const parts = key.split('.'); let node = target;
  for (let i = 0; i < parts.length - 1; i += 1) { const part = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i]; if (node[part] == null) node[part] = /^\d+$/.test(parts[i + 1]) ? [] : {}; node = node[part]; }
  node[/^\d+$/.test(parts.at(-1)) ? Number(parts.at(-1)) : parts.at(-1)] = value;
}
async function saveGitHubContent() {
  const response = await fetch('/api/github/content');
  if (!response.ok) { const result = await response.json().catch(() => ({})); return notify(result.error || 'Connectez-vous avec le mot de passe administrateur avant de publier.'); }
  const content = await response.json(); const form = new FormData(document.getElementById('siteForm'));
  const get = key => form.get(key) || '';
  content.home = { ...content.home, venueTitle: get('homeVenueTitle'), venueButton: get('homeVenueButton'), storyTitle: get('homeStoryTitle'), storyButton: get('homeStoryButton'), programmeTitle: get('homeProgrammeTitle'), programmeButton: get('homeProgrammeButton'), reservationTitle: get('homeReservationTitle'), giftTitle: get('homeGiftTitle'), contactTitle: get('homeContactTitle') };
  content.overlays = { ...content.overlays, programmeIntro: get('programmeIntro'), venueTitle: get('venueOverlayTitle'), reservationTitle: get('reservationOverlayTitle'), programmeTitle: get('programmeOverlayTitle'), giftsTitle: get('giftsOverlayTitle') };
  content.theme = { paper: get('themePaper'), green: get('themeGreen'), gold: get('themeGold') };
  document.querySelectorAll('[data-advanced-key]').forEach(field => setAdvancedValue(content, field.dataset.advancedKey, field.value));
  const update = await fetch('/api/github/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
  const result = await update.json().catch(() => ({})); notify(update.ok ? 'Contenu publié. Le site sera mis à jour automatiquement.' : (result.error || 'Publication impossible.'));
}
navItems.forEach(item => item.addEventListener('click', () => showView(item.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showView(button.dataset.go)));
document.querySelector('.menu-toggle').addEventListener('click', () => document.querySelector('.sidebar').classList.toggle('open'));
const visualPhotoPaths = { homeVenue: 'assets/venue/lac-carling-officiel.jpg', homeStory: 'assets/source-photos/story-close.jpg', programme: 'assets/menu/programme.png', reservation: 'assets/menu/reservation.png', gifts: 'assets/menu/cadeaux.png', contact: 'assets/menu/contact-floral.png', storyTopLeft: 'assets/source-photos/story-red.jpg', storyTopRight: 'assets/source-photos/story-close.jpg', storyBottomLeft: 'assets/source-photos/story-drive.jpg', storyBottomRight: 'assets/source-photos/story-left-final.jpg', heroCouple: 'assets/source-photos/story-seated.jpg' };
window.addEventListener('message', event => {
  if (event.origin !== 'https://patrick-sarah.com') return;
  if (event.data?.type === 'site-edit') { visualDraft[event.data.key] = event.data.value; updateDraftCount(); notify('Modification visuelle enregistrée dans l’aperçu.'); }
  if (event.data?.type === 'site-link-edit') { visualLinkDraft[event.data.key] = event.data.value; updateDraftCount(); notify('Lien modifié dans l’aperçu.'); }
  if (event.data?.type === 'site-photo-edit') {
    const path = visualPhotoPaths[event.data.key]; if (!path) return;
    const picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/*';
    picker.onchange = () => { const file = picker.files?.[0]; if (!file || file.size > 10 * 1024 * 1024) return notify('Photo invalide ou trop volumineuse.'); const reader = new FileReader(); reader.onload = () => { visualPhotoDraft[event.data.key] = { path, name: file.name, content: String(reader.result).split(',')[1], preview: URL.createObjectURL(file) }; updateDraftCount(); document.getElementById('visualEditorFrame').contentWindow.postMessage({ type: 'site-photo-preview', key: event.data.key, url: visualPhotoDraft[event.data.key].preview }, 'https://patrick-sarah.com'); notify('Photo ajoutée à l’aperçu. Cliquez sur Mettre en ligne.'); }; reader.readAsDataURL(file); };
    picker.click();
  }
});
document.getElementById('publishVisual').addEventListener('click', async () => {
  const response = await fetch('/api/github/content');
  if (!response.ok) { const result = await response.json().catch(() => ({})); return notify(result.error || 'Connectez-vous avec le mot de passe administrateur avant de publier.'); }
  const content = await response.json(); Object.entries(visualDraft).forEach(([key, value]) => setAdvancedValue(content, key, value)); content.links = { ...content.links, ...visualLinkDraft };
  for (const photo of Object.values(visualPhotoDraft)) { const upload = await fetch('/api/github/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: photo.path, name: photo.name, content: photo.content }) }); if (!upload.ok) { const result = await upload.json().catch(() => ({})); return notify(result.error || 'Une photo n’a pas pu être publiée.'); } }
  const update = await fetch('/api/github/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
  const result = await update.json().catch(() => ({})); if (update.ok) { Object.keys(visualPhotoDraft).forEach(key => delete visualPhotoDraft[key]); Object.keys(visualDraft).forEach(key => delete visualDraft[key]); Object.keys(visualLinkDraft).forEach(key => delete visualLinkDraft[key]); updateDraftCount(); } notify(update.ok ? 'Aperçu publié. Le site sera mis à jour automatiquement.' : (result.error || 'Publication impossible.'));
});

async function loadDashboard() {
  const [{ data: settings }, { data: content }, { data: links }, { data: rsvps, error }] = await Promise.all([supabase.from('site_settings').select('*').eq('id', true).single(), supabase.from('site_content').select('*'), supabase.from('payment_links').select('*'), supabase.from('rsvps').select('*')]);
  if (error) return notify('Impossible de charger les réservations.');
  ['couple_names', 'event_date', 'venue_name', 'venue_city', 'hero_message', 'contact_email', 'contact_message'].forEach(key => setField(key, settings[key]));
  content.forEach(item => setField(item.slug, item.body));
  links.forEach(link => { document.getElementById(link.kind === 'reservation' ? 'bookingLabel' : 'giftLabel').value = link.label; document.getElementById(link.kind === 'reservation' ? 'bookingUrl' : 'giftUrl').value = link.destination_url || ''; });
  document.querySelector('#dashboard .stats article:nth-child(1) strong').textContent = rsvps.length;
  document.querySelector('#dashboard .stats article:nth-child(2) strong').textContent = rsvps.filter(r => r.attendance === 'yes').reduce((sum, r) => sum + r.party_size, 0);
}
async function saveSite() {
  const form = new FormData(document.getElementById('siteForm'));
  const settings = Object.fromEntries(['couple_names', 'event_date', 'venue_name', 'venue_city', 'hero_message', 'contact_email', 'contact_message'].map(key => [key, form.get(key) || null]));
  const { error: settingsError } = await supabase.from('site_settings').update(settings).eq('id', true);
  const { error: contentError } = await supabase.from('site_content').upsert(['story', 'programme', 'menu'].map(slug => ({ slug, body: form.get(slug) || '' })));
  notify(settingsError || contentError ? 'La sauvegarde a échoué.' : 'Contenu enregistré.');
}
async function savePayments() {
  const current = await fetch('/api/github/content');
  if (!current.ok) { const result = await current.json().catch(() => ({})); return notify(result.error || 'Connectez-vous avec le mot de passe administrateur avant de publier.'); }
  const content = await current.json();
  const bookingUrl = document.getElementById('bookingUrl').value.trim();
  const giftUrl = document.getElementById('giftUrl').value.trim();
  const cardPaymentUrl = document.getElementById('cardPaymentUrl').value.trim();
  const bookingLabel = document.getElementById('bookingLabel').value.trim();
  const giftLabel = document.getElementById('giftLabel').value.trim();
  content.links = { ...content.links, reservationForm: bookingUrl, giftPaymentUrl: giftUrl };
  content.reservation = { ...content.reservation, cardPaymentUrl, bookingLabel };
  content.gifts = { ...content.gifts, giftLabel };
  const update = await fetch('/api/github/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
  const result = await update.json().catch(() => ({}));
  notify(update.ok ? 'Liens publiés. Ils sont maintenant actifs sur le site.' : (result.error || 'Publication impossible.'));
}
document.querySelector('[data-save="site"]')?.addEventListener('click', () => supabase ? saveSite() : notify('La base sécurisée est en cours d’activation.'));
document.querySelector('[data-save="github-content"]').addEventListener('click', saveGitHubContent);
document.querySelector('[data-save="payments"]').addEventListener('click', () => supabase ? savePayments() : notify('La base sécurisée est en cours d’activation.'));
document.getElementById('uploadPhotos').addEventListener('click', () => document.querySelector('input[data-replace]').click());
document.querySelectorAll('input[data-replace]').forEach(input => input.addEventListener('change', async () => {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) return notify('La photo doit faire moins de 10 Mo.');
  const reader = new FileReader();
  reader.onload = async () => {
    const content = String(reader.result).split(',')[1];
    notify('Enregistrement de la photo…');
    const response = await fetch('/api/github/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: input.dataset.replace, content, name: file.name }) });
    const result = await response.json().catch(() => ({}));
    notify(response.ok ? 'Photo enregistrée. Le site sera mis à jour automatiquement.' : (result.error || 'Impossible de remplacer la photo.'));
    if (response.ok) input.closest('.photo-admin-item').querySelector('img').src = `${URL.createObjectURL(file)}`;
  };
  reader.readAsDataURL(file);
}));
document.getElementById('inviteAdmin').addEventListener('click', async () => {
  if (!supabase) return;
  const email = window.prompt('Adresse courriel de la personne à ajouter :');
  if (!email) return;
  const { error } = await supabase.rpc('invite_admin', { invitee_email: email, invitee_role: 'editor' });
  notify(error ? 'Impossible d’ajouter ce courriel.' : 'Courriel autorisé. La personne peut maintenant se connecter avec son lien sécurisé.');
});
document.getElementById('restoreVersion').addEventListener('click', async () => {
  const response = await fetch('/api/github/history'); if (!response.ok) return notify('Connectez-vous avec le mot de passe administrateur pour voir l’historique.');
  const versions = await response.json(); if (!versions.length) return notify('Aucune version disponible.');
  const choices = versions.map((version, index) => `${index + 1}. ${version.message} (${new Date(version.date).toLocaleString('fr-CA')})`).join('\n'); const selection = window.prompt(`Choisissez le numéro de la version à restaurer :\n${choices}`); const version = versions[Number(selection) - 1]; if (!version) return;
  if (!window.confirm('Restaurer cette version ? Une nouvelle publication sera créée.')) return;
  const restore = await fetch('/api/github/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sha: version.sha }) }); notify(restore.ok ? 'Version restaurée. Le site sera redéployé automatiquement.' : 'Restauration impossible.');
});
document.getElementById('changePassword').addEventListener('click', async () => { const password = document.getElementById('newAdminPassword').value; const response = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }); const result = await response.json().catch(() => ({})); notify(response.ok ? 'Mot de passe changé.' : (result.error || 'Modification impossible.')); });
document.getElementById('signOut').addEventListener('click', async () => { if (supabase) await supabase.auth.signOut(); await fetch('/api/auth/logout'); location.reload(); });
if (!configured) authCopy.textContent = 'Entrez votre identifiant et votre mot de passe administrateur.';
else {
  authButton.disabled = false; authCopy.textContent = 'Entrez votre identifiant et votre mot de passe administrateur.';
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    const { error } = await supabase.rpc('claim_admin_access');
    const { data: role } = await supabase.from('admin_users').select('role').eq('user_id', session.user.id).maybeSingle();
    if (!error && role) { document.body.classList.add('authenticated'); authGate.classList.add('hidden'); loadDashboard(); maybeOpenOnboarding(); }
    else authStatus.textContent = 'Ce compte ne possède pas encore l’accès administrateur.';
  }
}
authForm.addEventListener('submit', async event => {
  event.preventDefault();
  authButton.disabled = true;
  const response = await fetch('/api/auth/password-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: document.getElementById('authUser').value, password: document.getElementById('authPassword').value }) });
  if (response.ok) window.location.reload();
  else authStatus.textContent = (await response.json().catch(() => ({}))).error || 'Connexion impossible.';
  authButton.disabled = false;
});
fetch('/api/auth/session').then(response => { if (response.ok) { document.body.classList.add('authenticated'); authGate.classList.add('hidden'); loadGitHubContent(); maybeOpenOnboarding(); } }).catch(() => {});
