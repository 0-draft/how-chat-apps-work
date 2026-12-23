# How chat apps work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img alt="The 'From send to read' sequence diagram at step 6: the messaging service pushes EVENT seq=1042 to B's phone" src="docs/screenshot-light.png">
</picture>

You tap send. Under a second later the message is on someone else's phone, and a little after that yours says Read. This site follows that one message the whole way, a frame at a time: the connection it rides on, the number the server stamps on it, the ACK that gets lost in a tunnel, the push notification that wakes a sleeping phone, the keys that keep the server from reading it.

**[Read it](https://0-draft.github.io/how-chat-apps-work/)** · [日本語](https://0-draft.github.io/how-chat-apps-work/ja/)

## What's in it

- **From send to read**: client IDs, server-assigned `seq`, and why receipts are positions, not per-message
- **The always-on connection**: DNS, TCP, TLS 1.3, auth, heartbeats, and reconnecting without a stampede
- **Why it never arrives twice**: a lost ACK, a retry, and the unique key that makes it harmless
- **Delivered while the app is closed**: APNs / FCM, notification service extensions, cursor-based sync
- **A letter the server can't read**: ECDH, AES-GCM, and what the Double Ratchet adds
- **Groups**: fan-out on read vs. write, counting readers, Sender Keys
- **Photos and video**: signed uploads, encrypted blobs, and the message as a claim ticket
- **Try it**: two phones and a server you can break on purpose
- **Real apps**: what LINE, WhatsApp, Signal, iMessage, Messenger, Telegram and Discord have published about their own systems

Each diagram stays in place while you step through it with the buttons, the arrow keys, or by picking a step from the list. Colour means who is talking: A is green, B is pink, C is yellow, the app's servers are blue and other companies' services are grey. Every step is a link (`#overview-6`), so you can point someone at the exact moment you mean.

## How accurate is it

The protocol in the diagrams is made up. It's a composite of what most chat apps do, with field names chosen to be readable rather than to match any one product.

Claims about real apps are a different matter. Each one lives in [`src/lib/apps.ts`](src/lib/apps.ts) next to the primary source it came from, and describes those apps as of 22 November 2026.

## Running it

```sh
npm ci
npm run dev
```

`npm test` runs the unit and rendering tests. `npm run e2e` drives both languages on a desktop, a phone and in dark mode, with axe checking accessibility as it goes.

## How it's built

[Astro](https://astro.build) renders every diagram to SVG at build time, so with JavaScript off the page still shows every diagram and every step's text. A small custom element, [`<seq-player>`](src/scripts/seq-player.ts), folds the steps down to a list and adds the stepping. The simulator is a [Svelte](https://svelte.dev) island on top of a [pure reducer](src/lib/sim/model.ts). English and Japanese share the same step data; each string is stored as `{ en, ja }`, and the tests fail if one language is missing or the two drift apart in structure.

Both languages are set in M PLUS Rounded 1c, with Martian Mono for code.

## License

Code is [MIT](LICENSE). The writing and diagrams (`src/content/`, `src/lib/sequences/`, `src/lib/apps.ts`, `docs/`) are [CC BY 4.0](LICENSE-CONTENT): reuse them anywhere, with attribution.
