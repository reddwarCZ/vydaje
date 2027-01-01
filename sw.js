const CACHE = 'vydaje-d65526070b1c';
const PAGE = '/vydaje/index.html';
const FILES = ["/vydaje/_expo/static/js/web/__common-a05042deb774444d57f0664860baf1bf.js","/vydaje/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/vydaje/_expo/static/js/web/_layout-74c7e7e888b9ef1ac5879bed317aacca.js","/vydaje/_expo/static/js/web/_layout-bea2808a719a2068444e3ae5e5c14d93.js","/vydaje/_expo/static/js/web/categories-e99f8fcdd2bf108ead0d733077fef8ab.js","/vydaje/_expo/static/js/web/category-966e68ee605629e925222ed3ffe2b6a5.js","/vydaje/_expo/static/js/web/entry-75299e35dc8240a17d370b51b40e09c5.js","/vydaje/_expo/static/js/web/form-a86e7c4779283d4ed95aa8646567bf1b.js","/vydaje/_expo/static/js/web/index-0e7e88a0deef45080e49242fa3d1dfeb.js","/vydaje/_expo/static/js/web/recurring-f4dd30f817d06d3d6bd9ddb0924f2cd5.js","/vydaje/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","/vydaje/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/vydaje/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/vydaje/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/vydaje/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/vydaje/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/vydaje/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/vydaje/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","/vydaje/favicon.ico","/vydaje/icon.png","/vydaje/index.html","/vydaje/manifest.json"];

// Celá aplikace se uloží do telefonu. Novější verze se použije až po zavření té staré.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vydaje-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const wanted = e.request.mode === 'navigate' ? PAGE : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted)).then((hit) => hit || fetch(e.request)));
});
