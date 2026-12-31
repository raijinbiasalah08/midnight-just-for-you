# Midnight, Just for You · Plaza de Bansud

A mobile New Year’s game for two. The plaza, the couple and the three stars are modeled with Three.js. The sky, fireworks and scratch card are drawn on canvas.

## Quick start

Open [dist/index.html](dist/index.html) in a browser after cloning the repository. The built site runs without installing any dependencies.

To make a single HTML file to share, run `node bundle.cjs` from the project folder. It creates two files in `copies/`.

- **Plaza de Bansud 2027.html** contains the full offline game.
- **Personalize Plaza de Bansud.html** lets you edit and preview the game, then save a new copy.

## Make it yours

The repository and both offline files include the personal letter and portrait. Edit the names, greeting, letter and photo path in [dist/personalize.js](dist/personalize.js). The first star reveals `dist/assets/us.jpg`. If the photo is unavailable, the backup note appears.

In the offline editor, choose **Preview**, then **Save her copy**. The editor saves changes locally and leaves the hosted game unchanged.

## Play

Open `dist/index.html` in a modern browser. Drag sideways or use the left and right arrows to turn the globe. Press Home to face the bench. Each glowing star is a button that opens a different surprise.

* Brush away the stardust or choose **Reveal photo**.
* Send three hearts to slide together on the bench.
* Flip two cards at a time to find three matching pairs. Use Tab, Enter or the arrow keys to play with a keyboard. Find the last pair and you’ll return to the sky. Open the star again to play another round.

You can return to the sky with Escape. Open all three surprises to connect the constellation. **Meet me at midnight** starts the countdown whenever you visit. Watch the fireworks together from the bench. Choose **Watch again** for a second show. Open the envelope for the letter. You can also replay fireworks while reading.

Sound starts off. The game honors reduced motion. Browsers without WebGL 2 get still views of the same plaza and bench and can play the entire game. Turning the globe requires WebGL 2.

## Rebuild

The static site is ready to serve from the `dist` folder. For a local preview run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and visit [the local site](http://127.0.0.1:8080/).

For changes to the Three.js models, install Node.js and run `npm ci` followed by `node build.cjs`. This bundles the 3D code into `dist/globe.js`. Edit the shape and colors in `src/couple.js` and the fireworks point of view in `src/watch.js`. Adjust the architecture, landscaping and lighting in `src/plaza.js` and `src/main.js`. The fallback files in `dist/assets` are pre-rendered images of the included models.

Run `node bundle.cjs` again after editing to regenerate both offline files.

## Visual references and credits

The setting is a stylized miniature inspired by [Bansud Municipal Park and Plaza](https://www.travelorientalmindoro.ph/place/bansud-municipal-park-and-plaza) in Oriental Mindoro. Turn the globe to see the colored Bansud sign. The models and textures were built for this scene.

The Three.js and font licenses are in `dist/assets`.
