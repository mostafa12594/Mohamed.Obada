/* إشعار التشغيل وأزرار السماعات وزر الرجوع.
   يعتمد على Media Session القياسي (بدون خدمات في الخلفية) عشان يشتغل على كل إصدارات Android. */
(function () {
  const audio = document.getElementById('audio');
  const titleEl = document.getElementById('fName');
  const native = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.MediaSession;
  const hasSession = 'mediaSession' in navigator;
  const iconUrl = new URL('./icon.webp', location.href).href;

  function setMetadata() {
    const title = (titleEl && titleEl.textContent.trim()) || 'القرآن الكريم';
    const data = { title, artist: 'القارئ محمد عبادة', album: 'تلاوات القرآن الكريم',
                   artwork: [{ src: iconUrl, sizes: '512x512', type: 'image/webp' }] };
    if (native) native.setMetadata(data).catch(() => {});
    if (hasSession) { try { navigator.mediaSession.metadata = new MediaMetadata(data); } catch (_) {} }
  }

  function setState(state) {
    if (native) native.setPlaybackState({ playbackState: state }).catch(() => {});
    if (hasSession) { try { navigator.mediaSession.playbackState = state; } catch (_) {} }
  }

  function onAction(action, fn) {
    if (native) native.setActionHandler({ action }, fn ? (d) => fn(d) : null).catch(() => {});
    if (hasSession) { try { navigator.mediaSession.setActionHandler(action, fn || null); } catch (_) {} }
  }

  if (audio) {
    audio.addEventListener('play', () => { document.body.classList.add('started'); setMetadata(); setState('playing'); });
    audio.addEventListener('pause', () => setState('paused'));
    audio.addEventListener('ended', () => setState('none'));
  }

  onAction('play', () => audio && audio.play().catch(() => {}));
  onAction('seekbackward', d => { if (audio) audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)); });
  onAction('seekforward', d => { if (audio) audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (d.seekOffset || 10)); });
  onAction('pause', () => audio && audio.pause());
  onAction('previoustrack', () => document.getElementById('prev')?.click());
  onAction('nexttrack', () => document.getElementById('next')?.click());

  // زر الرجوع: يقفل المشغل لو مفتوح، وبعدين يرجع للرئيسية، ومن الرئيسية يقفل التطبيق
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App && App.addListener) {
    App.addListener('backButton', () => {
      const full = document.getElementById('full');
      if (full && full.classList.contains('open')) { full.classList.remove('open'); return; }
      const current = document.body.dataset.v || 'home';
      if (current !== 'home' && typeof window.view === 'function') { window.view('home'); return; }
      App.exitApp();
    });
  }
})();
