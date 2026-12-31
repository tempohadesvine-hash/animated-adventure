# Moore Tech

Small phone-first apps and services from Halifax, NS. **Portfolio page:** https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/index.html

| Project | What it is | Status | Where |
|---|---|---|---|
| HireCall | AI phone line for job seekers | Live | [site](https://hirecall.netlify.app) · [`hirecall/`](hirecall) |
| Menagerie Poker | Animal-suit poker study companion | Demo | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/poker.html) · [`menagerie-poker/`](menagerie-poker) |
| Hushfield | Cancels hum, masks noise | Demo | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/hushfield.html) · [Android app](android-hushfield) |
| Recap Deck | Notes into recap flashcards | Demo | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/deck.html) |
| Burger Till Trainer | Cash register practice with Canadian tax | Demo | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/burger-till.html) |
| Binary Forge | Build and benchmark a WebAssembly binary | Demo | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/binary-forge.html) |
| The Catalog | #cat store preview, orders not open yet | Preview | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/catalog.html) · [Android app](android-catalog) |
| Shortener | Short links for the apps | Live | [open](https://moorego.netlify.app) · [`shortener/`](shortener) |
| Catgotchi | Real-time pixel cat | Early web version | [open](https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/cat.html) |
| Harbourline | Calling app, simulated calls | Prototype | not in this repo |
| Anzan Trainer | Mental abacus drills | Coming soon | not in this repo |
| Glance Lab | Number sense trainer | Coming soon | not in this repo |
| Hangul Drill | Korean reading and phrases | Coming soon | not in this repo |
| Loanword Ladder | French and Spanish through cognates | Coming soon | not in this repo |
| Harbour Strength | 1:1 strength coaching | Page coming | not in this repo |

## Command line

`./mt list` shows the apps, `./mt open burger-till` opens one, `./mt serve` runs everything at http://localhost:8080.

---

# Hushfield

A phone web app that listens to the room and cancels or masks the most annoying sound.

**Open on your phone:** https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/hushfield.html

## What it does

- **Auto** (default): scores every sound by loudness to the ear, tonality and persistence, then picks the right mode for the worst one.
- **Hum Lock**: plays an inverted copy of a steady tone under 1 kHz (fridge, fan, engine, electrical hum) and auto-tunes phase and level.
- **Live Invert**: flips the live mic signal below ~250 Hz for deep rumble.
- **Mask**: brown, pink or white noise that rises with the room level, for voices, clatter and high whines.

Includes a live 20 Hz – 8 kHz spectrum, a reduction readout in dB, a screen wake lock and an idea queue.

## Use

1. Open the link in Chrome (needs https for the microphone).
2. Tap **Start listening** and allow the microphone.
3. Wear wired earbuds — cancellation only works at your ear, not through the phone speaker.
4. Menu → **Add to Home screen** to launch it like an app.

## Limits

Browser audio adds 20–50 ms of latency, so true cancellation only works on steady, low-pitched sound. Voices and sudden noises get masked instead. The Android app in `android-hushfield/` has the same limits. A native audio engine (Oboe) is the next step for lower latency.

---

# Catgotchi

A pixel cat you raise in real time — it keeps living while the app is closed.

**Open on your phone:** https://raw.githack.com/tempohadesvine-hash/animated-adventure/main/cat.html

- Name it and pick a fur colour (ginger, grey, black, cream)
- Stats: food, fun, energy, clean, health — they drop over real hours
- Feed (kibble or fish treat), laser-pointer mini-game, pet (tap the cat), clean, sleep/wake, meds
- Grows from kitten to adult to senior; weight goes up with treats and down with play
- Messes, colds and a day/night window tied to your clock
- Neglect it for about a day and it wanders off; then you can adopt again
- Diary of what happened while you were away, plus an idea queue

---

# Menagerie Poker

Animal-coded poker companion (Cats=Clubs, Dogs=Diamonds, Hogs=Hearts, Snakes=Spades). Source in `menagerie-poker/` (React + TS + Tailwind, `npm install && npm run dev`, `npm test`). Prebuilt single file: `poker.html`.

---

# HireCall site

`hirecall/` — full site for hirecall.netlify.app: home, pricing, signup (Netlify form with resume upload), thanks, privacy, terms, 404. Google Cloud: open Cloud Shell, clone this repo, then run `hirecall/gcp-deploy.sh` to publish it on Firebase Hosting at project-d36a4e41-cb82-458c-9e2.web.app (`preview` and `status` subcommands too). The signup form now opens the visitor's email app instead of using Netlify Forms.

---

# Burger Till Trainer

`burger-till.html`: one file, made-up menu. Ring up the order, charge, then type the change. Tracks accuracy, streak and speed on your device. Add `#owner` to the link once to show the idea queue.

---

# Binary Forge

`binary-forge.html`: one file. Add steps, see the exact WebAssembly bytes, then run the benchmark. `#owner` shows the idea queue here too.
