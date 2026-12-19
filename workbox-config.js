// Service worker for the PWA, written into dist/ after `expo export -p web` (npm run build:web).
// Only the app shell is cached here. API answers are kept by TanStack Query (src/storage/queryCache.ts), never by
// the service worker, so a rep's data is cleared on sign-out.
module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{js,html,css,ttf,ico,png,json}'],
  swDest: 'dist/sw.js',
  // A new deploy takes over at the next launch instead of waiting for every tab to close.
  skipWaiting: true,
  clientsClaim: true,
  // Deep links such as /leads/101 open the app shell offline; /callback must always reach the network-free shell too.
  navigateFallback: '/index.html',
  maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
}
