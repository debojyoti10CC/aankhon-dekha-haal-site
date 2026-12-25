# Aankhon Dekha Haal: the landing page

The page at **[aankhon.djyo.tech](https://aankhon.djyo.tech)** for [Aankhon Dekha Haal](https://github.com/debojyoti10CC/aankhon-dekha-haal), an app where two live commentators call your push-ups.

Hold the marigold button and the athlete does push-ups on a rooftop while the neighbours cheer. It runs the app's own counting and match rules, with the same recorded Sarvam voices. Further down you can hear one player's verdict in six languages.

Plain HTML, CSS and JavaScript, no build step.

```
npx wrangler dev       # look at it locally
npx wrangler deploy    # publish
```

`/play/` on the same address is the app itself, deployed from the app's repository. The voices are loaded from there, so they are silent when you run this page on your own computer. `terrace.js` draws the rooftop. `counter.js`, `match.js`, `rival.js`, `lines.js` and `pixel.js` are copied from the app; change them there first.

Demo footage in `public/set.mp4` and `public/poster.jpg`: [Interval Push-ups](https://commons.wikimedia.org/wiki/File:Interval_Push-ups.webm) by Taco Fleur, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), cropped and trimmed, with graphics added. Those two files stay under that licence. The code is MIT licensed.
