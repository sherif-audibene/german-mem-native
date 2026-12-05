# GermanMem

A vocabulary trainer for learning German from Arabic. It has 4,407 German words with their Arabic and English meanings. You answer multiple-choice cards, and spaced repetition decides when each word comes back. It runs on Android, iOS and the web (Expo / React Native).

<p align="center">
  <img src="docs/screenshots/01-home.png" width="260" alt="Overview screen">
  <img src="docs/screenshots/02-question.png" width="260" alt="A question card">
  <img src="docs/screenshots/10-reverse.png" width="260" alt="Reverse mode: Arabic shown, pick the German">
</p>

- [Using the app](#using-the-app)
  - [Overview](#overview)
  - [Sessions](#sessions)
  - [Hard words](#hard-words)
  - [Word lists](#word-lists)
  - [Settings](#settings)
  - [Keyboard shortcuts (web)](#keyboard-shortcuts-web)
- [How scheduling works](#how-scheduling-works)
- [Running it](#running-it)
- [Project layout](#project-layout)
- [The word list](#the-word-list)
- [Stored data](#stored-data)
- [Regenerating the screenshots](#regenerating-the-screenshots)

---

## Using the app

### Overview

<img src="docs/screenshots/01-home.png" width="280" align="right" alt="Overview screen">

The overview is the home screen. The yellow card, styled like a German town sign (Ortsschild), shows how many words you have **learned** out of the whole list. A word counts as learned once you remember it after a 7-day gap.

Below the card are counters. Tap any row with a `›` to open its word list:

| Row | Meaning |
|---|---|
| **Due for review** | Words whose next review date has passed |
| **Still learning** | Words you've seen but haven't held through a 7-day gap yet |
| **Words you keep missing** | Words you've gotten wrong at least once and haven't learned yet. Shown in red when there are any |
| **Hard words** | Words you marked as hard yourself |
| **Not seen yet** | Words that haven't come up yet |
| **Answered today** | Words you answered today |
| **Streak** | Consecutive days with at least one answer. It resets if you skip a whole day |

The black button starts a session. Its label says what the session holds, for example *Review 8 + learn 10 new*. When nothing is due and there are no new words left, it reads *All done. Come back tomorrow* and is disabled.

<br clear="right">

### Sessions

A session holds up to **60 due reviews** (oldest first) plus **10 new words**.

<p>
  <img src="docs/screenshots/02-question.png" width="230" alt="Question">
  <img src="docs/screenshots/03-wrong.png" width="230" alt="Wrong answer">
  <img src="docs/screenshots/04-right-and-hard.png" width="230" alt="Right answer, marked as hard">
</p>

Each card shows the German word on the town sign:

- **Nouns** show their article in colour (**der** blue, **die** red, **das** green) and their plural form (*Plural -e*, or *Plural same as singular*).
- Below are **four Arabic options**. The wrong options are the same kind of word as the right one (noun, verb, phrase or other), so you can't guess from the word type. For Arabic verbs they also match the verb form.
- After you answer, the **English** meaning appears under the sign.
- **Pronunciation** plays as soon as the German word is on screen (nouns with their article). Tap the sign to hear it again. In reverse mode it plays only after you answer, so it doesn't give the answer away; tap the sign or the green answer to replay.

What happens when you answer:

- **Right:** the button turns green and the next card appears after about a second.
- **Wrong:** your pick turns red and the right answer turns green. The card waits until you press **Next**. The word comes back about 3 cards later in the same session and keeps coming back until you get it right.
- **I already know this word:** skips the card and schedules the word for review in 30 days. It counts as learned right away.

The bar at the top shows your progress (`done/total`). **✕** ends the session early. Answers you've already given are saved.

<img src="docs/screenshots/08-done.png" width="230" align="right" alt="Session finished">

When the queue is empty you get **Fertig!** with the number of words you got right on the first try.

<br clear="right">

### Hard words

Tap **☆ Mark as hard** at the top of any card to add the word to *Hard words* (it turns into **★ Hard word**). Tap it again to remove the word. Words stay on this list until you unmark them, however well you know them.

### Word lists

<p>
  <img src="docs/screenshots/05-list-missing.png" width="230" alt="Words you keep missing">
  <img src="docs/screenshots/07-list-hard.png" width="230" alt="Hard words">
  <img src="docs/screenshots/06-list-learned.png" width="230" alt="Learned words">
</p>

Each list shows the German word (with its coloured article), the Arabic and, for words you've seen, when the word is due next (*due now*, *tomorrow*, *in 3 days*). `×3` in red means you've gotten the word wrong 3 times.

*Words you keep missing* and *Hard words* both have a **Practice** button that starts a short round of up to 20 words:

- **Words you keep missing** practises the most-missed words first.
- **Hard words** practises a random 20 each time, so a long list gets covered over several rounds.

Practice rounds don't count against your schedule. A wrong answer still sends the word back to the start of the schedule, but a right answer doesn't move its next review further out.

### Settings

<p>
  <img src="docs/screenshots/09-settings.png" width="230" alt="Settings page">
  <img src="docs/screenshots/11-reverse-answered.png" width="230" alt="Reverse mode, answered">
</p>

**⚙ Settings** at the top right of the overview opens the settings page:

- **Random order:** new words are drawn from anywhere in the list, and reviews and new words are shuffled together. When it's off, new words come in list order and reviews come before new words.
- **Show Arabic, pick German:** reverse mode. The sign shows the Arabic and the options are German words with their articles. Scheduling is shared with the normal direction, so a word has one schedule no matter which way you answer it.
- **Play pronunciation automatically:** on by default. Turn it off to play words only when you tap them.

<br clear="right">

### Keyboard shortcuts (web)

| Key | Action |
|---|---|
| `1`–`4` | Pick an option |
| `Enter` / `Space` | Next card (after a wrong answer) |
| `h` | Mark or unmark the word as hard |
| `p` | Play the pronunciation |

On Android, the hardware **back** button returns to the overview from a session or a list instead of closing the app.

---

## How scheduling works

GermanMem uses Leitner boxes. Every word you've seen sits in a box from 0 to 6, and the box decides how long it waits before it's due again:

| Box | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Wait (days) | 0 | 1 | 3 | 7 | 14 | 30 | 90 |

- A **right** answer moves the word up one box (box 6 is the top).
- A **wrong** answer drops it to box 0 and adds a *lapse*.
- **Box 3 or higher** counts as **learned**, which means you held the word through a 7-day gap.
- *Words you keep missing* are words with at least one lapse that are still below box 3.
- *I already know this word* puts the word straight into box 5 (due in 30 days).

All of this lives in `src/srs.js` as pure functions with no React code. Run its tests with:

```sh
node src/srs.test.mjs
```

---

## Running it

You need Node.js 18+.

```sh
npm install
npm run web        # in the browser
npm start          # Expo dev server; scan the QR code with Expo Go
npm run android    # native Android build (needs Android SDK)
npm run ios        # native iOS build (needs Xcode)
```

### Building an APK

Builds go through [EAS](https://docs.expo.dev/build/introduction/). The `preview` profile in `eas.json` produces an installable Android APK:

```sh
npx eas build -p android --profile preview
```

The `production` profile builds a store bundle.

---

## Project layout

```
App.js             State, persistence, and switching between screens
src/Home.js        Overview: counters, start button
src/Settings.js    Settings page
src/Session.js     The quiz: cards, options, retry queue, keyboard shortcuts
src/WordList.js    Word list screens and the Practice button
src/srs.js         Scheduling, queue building, option picking, word parsing (pure functions)
src/srs.test.mjs   Tests for srs.js
src/theme.js       Colours, DIN font, town-sign styles, tablet scaling
src/audio.js       Generated: word ID → pronunciation mp3
assets/words.json  The vocabulary
assets/audio/      Generated pronunciation mp3s
scripts/gen_audio.py  Generates the audio
```

On phones the UI is drawn at 1×. On tablets everything is scaled up to 1.6× (see `sz()` in `theme.js`). The web version keeps a fixed-width column.

---

## The word list

`assets/words.json` is an array of entries like these:

```json
{ "#": 2, "German": "das Flugzeug; -e", "English": "airplane", "Arabic": "طائرة" }
```

`parseWords()` cleans up the list when the app loads:

- Skips rows with no German or no Arabic, and duplicate German entries.
- Splits nouns into **article**, **lemma** and **plural** (`"das Flugzeug; -e"` → `das` / `Flugzeug` / `-e`) and capitalises lowercase nouns.
- Keeps only the first Arabic meaning (before `؛` or `;`) and strips German plural endings that leaked into the Arabic.
- Removes quiz hints such as `('a_')` from the English.
- Guesses the word type (noun, verb, phrase, other) so wrong options can match it. The data has no part-of-speech column.

The German text is the word's ID, so if you edit a word's German you lose its progress.

### Pronunciation audio

Each word has an mp3 in `assets/audio/`, made with Microsoft's neural German voice *Katja* (via [edge-tts](https://github.com/rany2/edge-tts), free, no API key). Nouns are spoken with their article; plural endings, grammar notes like `(adj)` and `...` placeholders are cleaned out first. Files are named by a hash of the German text.

After adding or editing words, generate the missing files and the `src/audio.js` map:

```sh
pip install edge-tts   # ffmpeg must be installed too
python3 scripts/gen_audio.py
```

It skips words that already have a file. Editing a word's German creates a new file and leaves the old one in `assets/audio/`, still bundled; delete it to save space. All 4,400 words take about 10 minutes.

---

## Stored data

Progress is saved on the device under the key `progress:v1` (AsyncStorage on mobile, `localStorage` on web):

```js
{
  cards:    { [german]: { box, due, last, lapses } }, // due/last are ms timestamps
  hard:     { [german]: markedAt },
  stats:    { day, count, streak },                    // for the streak
  settings: { random, reverse, autoplay }        // autoplay: missing means on
}
```

There's no account and no sync. Uninstalling the app or clearing site data deletes your progress.

---

## Regenerating the screenshots

The images in `docs/screenshots/` were taken from the web build (`npm run web`) in a 400×860 viewport at 2× scale, with sample progress loaded into `localStorage["progress:v1"]`: about 180 learned words, 8 due, a few misses and 4 hard words. To retake them, run the app on the web, load similar progress, and screenshot the same screens. A right answer moves on after 900 ms, so for `04` and `11` stretch that timer in the page first.
