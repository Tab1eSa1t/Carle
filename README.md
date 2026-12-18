# Carle

A daily car guessing game in the spirit of Wordle. Guess a car and see how close its specs are to the mystery car.

Live at https://carle-neon.vercel.app

Deployed on Vercel from the main branch. Every push to main updates the live site.

## Project structure

No build step: plain HTML, CSS and JavaScript modules.

```
index.html            page markup
vercel.json           security headers for the live site
css/style.css         all styles
img/preview.png       the picture shown when a link to the game is shared
js/boot.js            sets light or dark before the page is drawn
js/main.js            starts the game and handles guesses
js/state.js           daily / unlimited games, stats, settings (saved in localStorage)
js/specs.js           the 12 specs and how a guess compares with the mystery car
js/utils.js           small shared helpers (dates, storage, text)
js/data/cars.js       the car list
js/art/shapes.js      the shape of each car, as short lists of points
js/art/draw.js        draws a car as a retro poster
js/art/wheels.js      wheel styles
js/art/colours.js     the poster colours
js/art/drape.js       fits the blanket to the car under it
js/ui/stage.js        the blanket over the car
js/ui/panel.js        guess panel and result
js/ui/guesses.js      guess history: a small poster and spec tiles per guess
js/ui/search.js       car search with suggestions
js/ui/modals.js       how to play, statistics, settings
js/ui/toast.js        pop-up messages
```

To run it locally, serve the folder (modules don't load from `file://`), for example `python -m http.server`.
