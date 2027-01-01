const CACHE = 'vydaje-6c2fbc7fc129';
const PAGE = '/vydaje/index.html';
const FILES = ["/vydaje/_expo/static/js/web/__common-cd0334cc3f3f00b904e6df3966775dbb.js","/vydaje/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","/vydaje/_expo/static/js/web/_layout-4a4f63578f7f67f17f20919188e32c4e.js","/vydaje/_expo/static/js/web/_layout-ba38dc1b0aae61cfa6af764d1ca6230d.js","/vydaje/_expo/static/js/web/backup-137e969af45029b3ffbd9250d8220bd2.js","/vydaje/_expo/static/js/web/categories-e0864e776ba0b37c2227336ba722117c.js","/vydaje/_expo/static/js/web/category-e752c0e901bec3ab1a8346866472c585.js","/vydaje/_expo/static/js/web/entry-34d6fb680a39c99e02b1872ba6f192e7.js","/vydaje/_expo/static/js/web/form-51fd5469557031b3c80ff180f3cbca45.js","/vydaje/_expo/static/js/web/index-53f7847e7e25ae2a73a4eda099f2c9ed.js","/vydaje/_expo/static/js/web/recurring-cd70a6dd1dbe796a79fa15251c0958ff.js","/vydaje/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","/vydaje/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/vydaje/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/vydaje/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/vydaje/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/vydaje/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/vydaje/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/vydaje/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/vydaje/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","/vydaje/favicon.ico","/vydaje/icon.png","/vydaje/index.html","/vydaje/manifest.json"];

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
