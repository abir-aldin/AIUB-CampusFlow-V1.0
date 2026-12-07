'use strict';

(() => {
  const installButton = document.getElementById('installAppBtn');
  const modal = document.getElementById('pwaInstallModal');
  const instructions = document.getElementById('pwaInstallInstructions');
  const closeButton = document.getElementById('closePwaInstall');
  let deferredInstallPrompt = null;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isIOS = () =>
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const isAndroid = () => /android/i.test(window.navigator.userAgent);

  function openInstructions() {
    if (!modal || !instructions) return;

    if (isIOS()) {
      instructions.innerHTML = `
        <p>Install CampusFlow from Safari in a few steps:</p>
        <ol>
          <li>Open this website in <strong>Safari</strong>.</li>
          <li>Tap the <strong>Share</strong> button (the square with an upward arrow).</li>
          <li>Scroll and choose <strong>Add to Home Screen</strong>.</li>
          <li>Keep <strong>Open as Web App</strong> enabled if that option appears, then tap <strong>Add</strong>.</li>
        </ol>
        <div class="pwa-install-tip">If “Add to Home Screen” is missing, check Safari’s Share menu or use Safari rather than an in-app browser.</div>`;
    } else if (isAndroid()) {
      instructions.innerHTML = `
        <p>Add CampusFlow to your Android Home Screen:</p>
        <ol>
          <li>Open this website in <strong>Chrome</strong>.</li>
          <li>Tap the <strong>⋮</strong> menu in the top-right corner.</li>
          <li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
          <li>Confirm <strong>Install</strong> or <strong>Add</strong>.</li>
        </ol>
        <div class="pwa-install-tip">If Chrome shows an Install button automatically, you can use that instead.</div>`;
    } else {
      instructions.innerHTML = `
        <p>Install CampusFlow using your browser menu:</p>
        <ol>
          <li>Open this website in a supported browser such as Chrome or Edge.</li>
          <li>Choose <strong>Install AIUB CampusFlow</strong> or <strong>Install app</strong> from the browser menu/address bar.</li>
          <li>Confirm the installation.</li>
        </ol>
        <div class="pwa-install-tip">The website must be opened over HTTPS. GitHub Pages provides HTTPS when the secure URL is used.</div>`;
    }

    modal.classList.remove('hidden');
    if (closeButton) closeButton.focus();
  }

  function closeInstructions() {
    if (modal) modal.classList.add('hidden');
    if (installButton) installButton.focus();
  }

  if (closeButton) closeButton.addEventListener('click', closeInstructions);
  if (modal) {
    modal.querySelectorAll('[data-close-pwa-install]').forEach(el =>
      el.addEventListener('click', closeInstructions)
    );
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeInstructions();
    }
  });

  if (installButton) {
    if (isStandalone()) {
      installButton.hidden = true;
    } else {
      installButton.hidden = false;
      installButton.addEventListener('click', async () => {
        if (!deferredInstallPrompt) {
          openInstructions();
          return;
        }

        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          installButton.hidden = true;
        } else {
          openInstructions();
        }
      });
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installButton && !isStandalone()) {
      installButton.hidden = false;
      installButton.textContent = '＋ Install';
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installButton) installButton.hidden = true;
    if (modal) modal.classList.add('hidden');
  });

  // Service workers require HTTPS (GitHub Pages) or localhost.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js', { scope: './' })
        .then(registration => {
          registration.update().catch(() => {});
        })
        .catch(error => console.warn('CampusFlow offline support could not be registered:', error));
    });
  }
})();
