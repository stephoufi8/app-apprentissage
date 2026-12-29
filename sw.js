// Garde l'app dans l'iPhone pour qu'elle s'ouvre sans internet.
// Changer VERSION à chaque mise à jour.
const PREFIXE = "connaissance-";
const VERSION = PREFIXE + "2";
const FICHIERS = [
  "./", "style.css", "app.js", "couleurs.js", "sujets.js", "memoire.js", "son.js", "manifest.webmanifest",
  "lecons/index.js", "lecons/cathedrale.js", "lecons/cathedrale-dessins.js",
  ...Array.from({ length: 12 }, (_, i) => `audio/cathedrale/${i + 1}.mp3`),
  "polices/hanken-grotesk-latin-wght-normal.woff2",
  "polices/newsreader-latin-wght-normal.woff2",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(
        noms.filter((n) => n.startsWith(PREFIXE) && n !== VERSION).map((n) => caches.delete(n)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.open(VERSION)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((r) => r || fetch(e.request)),
  );
});
