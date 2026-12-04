const CACHE_NAME =
"cellnumera";

const urlsToCache = [

    "./",

"./index.html",
"./style.css",
"./app.js",

"./sounds/click.mp3",
"./sounds/deshacer.mp3",
"./sounds/finalizado.mp3"
];

self.addEventListener(
    "install",
    event => {

        event.waitUntil(

            caches.open(CACHE_NAME)
            .then(cache => {

                return cache.addAll(
                    urlsToCache
                );
            })
        );
    }
);

self.addEventListener(
    "fetch",
    event => {

        event.respondWith(

            caches.match(
                event.request
            )
            .then(response => {

                return response ||
                fetch(event.request);
            })
        );
    }
);
