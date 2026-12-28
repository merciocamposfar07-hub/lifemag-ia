// O instalador não lê nem armazena credenciais ou dados clínicos.
(() => {
  'use strict';
  const officialHost = 'lifemag-ia-clinico.merciocamposfar07.workers.dev';
  if (location.protocol !== 'https:' || location.hostname !== officialHost) return;
  let deferredPrompt = null;
  let installed = false;
  const button = document.getElementById('install-android');
  const status = document.getElementById('install-status');
  const tell = message => { if (status) { status.textContent = message; status.hidden = false; } };
  window.addEventListener('beforeinstallprompt', event => {
    // Na tela clínica e na tela de PIN, preserve o comportamento padrão do navegador.
    if (!button) return;
    event.preventDefault();
    deferredPrompt = event;
  });
  if (button) button.addEventListener('click', async () => {
    if (installed || window.matchMedia('(display-mode: standalone)').matches) {
      tell('O aplicativo já está aberto no modo instalado.'); return;
    }
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      deferredPrompt = null;
      try {
        await prompt.prompt();
        const result = await prompt.userChoice;
        tell(result.outcome === 'accepted' ? 'Instalação solicitada ao navegador.' : 'Instalação cancelada. Você pode tentar novamente pelo menu do Chrome.');
      } catch (_) { tell('Use o menu ⋮ do Chrome e escolha Adicionar à tela inicial ou Instalar aplicativo.'); }
      return;
    }
    tell('Abra o menu ⋮ do Chrome e selecione Adicionar à tela inicial ou Instalar aplicativo.');
  });
  window.addEventListener('appinstalled', () => {
    installed = true; deferredPrompt = null; tell('ClinFormulas instalado.');
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(() => {});
})();
