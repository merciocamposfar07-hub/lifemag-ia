// O navegador faz a instalação nativa. Não há tela, perfil ou prompt próprio.
(() => {
  'use strict';
  if(location.protocol !== 'https:' || location.hostname !== 'lifemag-ia-clinico.merciocamposfar07.workers.dev') return;
  if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(() => {});
})();
