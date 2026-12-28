// ClinFormulas: sem cache offline, sem armazenamento de prontuário no service worker.
// Todas as requisições, inclusive navegações, são atendidas normalmente pelo navegador/servidor.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    'ClinFormulas: conexão necessária. Nenhum dado clínico está disponível offline.',
    { status: 503, headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'} }
  )));
});
