/**
 * Attempts to launch the Spotify Desktop app protocol if installed, falling back
 * to the Spotify Web player without popup blocking.
 */
export function openSpotifySmart(target: string) {
  const clean = target.trim();
  if (!clean) return;

  let webUrl = '';
  let appUri = '';

  if (clean.startsWith('spotify:')) {
    appUri = clean;
    const parts = clean.split(':');
    if (parts.length >= 3) {
      webUrl = `https://open.spotify.com/${parts[1]}/${parts.slice(2).join('/')}`;
    } else if (parts[1] === 'search') {
      webUrl = `https://open.spotify.com/search/${encodeURIComponent(parts.slice(2).join(':'))}`;
    } else {
      webUrl = 'https://open.spotify.com';
    }
  } else if (clean.startsWith('http://') || clean.startsWith('https://')) {
    webUrl = clean;
    const match = clean.match(/open\.spotify\.com\/(track|playlist|album|artist|search)\/([^/?#]+)/);
    if (match) {
      const type = match[1];
      const val = decodeURIComponent(match[2]);
      appUri = `spotify:${type}:${val}`;
    } else {
      appUri = 'spotify:';
    }
  } else {
    webUrl = `https://open.spotify.com/search/${encodeURIComponent(clean)}`;
    appUri = `spotify:search:${encodeURIComponent(clean)}`;
  }

  const win = window.open('about:blank', '_blank');
  if (!win) {
    window.location.href = appUri;
    return;
  }

  try {
    win.document.title = 'Connecting to Spotify...';
    win.document.body.style.backgroundColor = '#0b0f19';
    win.document.body.style.color = '#f8fafc';
    win.document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    win.document.body.style.display = 'flex';
    win.document.body.style.flexDirection = 'column';
    win.document.body.style.alignItems = 'center';
    win.document.body.style.justifyContent = 'center';
    win.document.body.style.height = '100vh';
    win.document.body.style.margin = '0';
    win.document.body.style.textAlign = 'center';
    win.document.body.style.padding = '24px';

    win.document.body.innerHTML = `
      <div style="width:48px;height:48px;border:4px solid #10b981;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;margin-bottom:18px;"></div>
      <style>@keyframes spin { to { transform: rotate(360deg); } }</style>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
        <span style="font-size:24px;">🟢</span>
        <h2 style="margin:0;font-size:22px;font-weight:700;">Opening in Spotify...</h2>
      </div>
      <p style="margin:0 0 20px;color:#94a3b8;font-size:13px;max-width:380px;line-height:1.5;">
        Checking for Spotify Desktop App... If not installed, taking you to Spotify Web automatically.
      </p>
      <a id="btn-web" href="${webUrl}" style="background:#10b981;color:white;text-decoration:none;padding:10px 24px;border-radius:999px;font-weight:700;font-size:13px;display:inline-block;box-shadow:0 4px 12px rgba(16,185,129,0.3);">
        Continue to Spotify Web →
      </a>
    `;

    let appLaunched = false;
    win.addEventListener('blur', () => {
      appLaunched = true;
      setTimeout(() => {
        try {
          win.close();
        } catch {}
      }, 700);
    });

    try {
      win.location.href = appUri;
    } catch {}

    setTimeout(() => {
      if (!appLaunched && win && !win.closed) {
        win.location.replace(webUrl);
      }
    }, 1200);
  } catch {
    win.location.replace(webUrl);
  }
}
