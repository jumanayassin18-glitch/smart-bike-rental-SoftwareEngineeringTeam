// Imported by Robin's Vite config. API URL must match Axios.
export function pwaOptions(apiURL) {
  const api = new URL(apiURL);
  const prefix = api.href.replace(/\/$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    registerType: 'autoUpdate',
    includeAssets: ['offline.html', 'icons/*.png'],
    manifest: { name: 'Smart Bike Rental', short_name: 'SmartBike', display: 'standalone', theme_color: '#B8812A', background_color: '#F7F5F0', start_url: '/', scope: '/', icons: [
      {src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},
      {src:'icons/icon-512.png',sizes:'512x512',type:'image/png'},
      {src:'icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
    ] },
    workbox: {
      globPatterns: ['**/*.{html,js,css,png,svg,ico,woff2}'],
      navigateFallback: 'index.html',
      navigateFallbackDenylist: [/^\/api(?:\/|$)/],
      cleanupOutdatedCaches: true,
      runtimeCaching: [
        { urlPattern: new RegExp('^' + prefix + '/(?:stations|bikes)(?:\\?.*)?$'), method:'GET', handler:'NetworkFirst', options:{cacheName:'smartbike-stations-bikes', cacheableResponse:{statuses:[200]}, expiration:{maxEntries:50,maxAgeSeconds:86400}} },
        { urlPattern: new RegExp('^' + prefix + '/(?:users/me|rentals/history)(?:\\?.*)?$'), method:'GET', handler:'NetworkFirst', options:{cacheName:'smartbike-private', cacheableResponse:{statuses:[200]}, expiration:{maxEntries:30,maxAgeSeconds:86400}, plugins:[{
          // Partition private cache by SHA-256 of bearer token; never store raw token in cache key.
          cacheKeyWillBeUsed: async ({request}) => {
            const token = request.headers.get('Authorization') || '';
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
            const key = Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('');
            const url = new URL(request.url); url.searchParams.set('__pwa_session',key); return url.href;
          },
          cacheWillUpdate: async ({request,response}) => request.headers.get('Authorization') && response.status === 200 ? response : null
        }] } },
        {urlPattern:/^https:\/\/(?:[abc]\.)?tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/,method:'GET',handler:'StaleWhileRevalidate',options:{cacheName:'smartbike-map',cacheableResponse:{statuses:[0,200]},expiration:{maxEntries:100,maxAgeSeconds:604800}}},
        {urlPattern:({request})=>request.mode==='navigate',method:'GET',handler:'NetworkOnly',options:{precacheFallback:{fallbackURL:'/offline.html'}}}
      ]
    }
  };
}
