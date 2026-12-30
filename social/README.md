# Daily social videos

THE JOB SINCE 30 DECEMBER 2026: two meme videos a day, for Facebook and Instagram. Start with `python3 social/today.py`.
Make a video: `node social/funny-video.js video.json out stills`, look at `out/tmp/still-*.jpg`, then run it again without `stills`. It prints `layout ok` or `FIX:`.
Every file has `name`, `type`, `title`, `theme` (green, brick, night, cream) and `tune` (0 to 3). All are 1080x1920 and 17 seconds, with our own music and sounds. `social/funny/video-examples.json` has a good example of every type.

- `mug`: our own character, a mug of tea with a face. Title under 45 letters. Exactly four `scenes` of {say, face}, each `say` under 34 letters. The last one has `"zoom": true` and is the joke. Faces: calm, happy, smug, side (looking away), sweat, shock, dead, cry.
- `means`: three `pairs` of [what they say, what they mean], each under 34 letters. `left` and `right` change the two small labels.
- `chat`: `who`, `status` and six `messages` of ["me" or "them", words]. Under 34 letters each is best. The last one is the joke.
- `bars`: four `bars` of [label under 28 letters, number]. The last bar is the joke. `unit` changes the % sign. The mug reacts underneath. `faces` can change its five faces.
- `search`: `query` under 22 letters and four or five `results` under 26 letters, stranger each time.
- `guess`: title, four `options` under 30 letters, `answer` 0 to 3, and a `reveal` line under 75 letters. Works for silly and real questions.
- `board`: a station board. Four or five `rows` of [time, words under 14 letters, "On time", "ok", new status under 11 letters], with `head`, `clock` and `note`.
- `pause`: people press pause to get one of 13 or 17 `items` under 40 letters.

VOICES ARE ALWAYS ON (Sabbir chose this on 30 December 2026: "The voice matched the energy of the video, the tone, the sarcasm, the humor"). Put `"voice": true` in every file and run `sh social/setup-voice.sh` once. The mug talks with its mouth moving, `chat` has two voices, `means` has a posh voice and the mug. It prints `voice ok` or `FIX` for every line. If a title is spoken too fast, add a short `spokenTitle` (under 20 letters for bars and means). A `mug` scene can have `spoken` when the spoken words should differ from the written ones. THE VOICE IS VOICE 1 (Sabbir, 30 December 2026: "Every day until further instruction, use voice 1"). After setup-voice.sh run `sh social/setup-live.sh` once. The kit then uses Voice 1 by itself for the mug and prints `VOICE USED`. It records several takes of every line and keeps the best, so one video takes 4 to 10 minutes: run it in the background and wait. Finished lines are kept, so running again is quick, and only changed lines are recorded again. If a line prints FIX, reword it. Write numbers as words in `spoken` or `act`. If Voice 1 cannot be installed the kit uses the older voice; say so to Sabbir at the top. No credit is needed for any of these voices. Do not change the voices, and never add a plain narrator. `pause` and `board` hardly speak, so they are not used in the daily plan.

ACTING, THE MOST IMPORTANT PART. On 30 December 2026 Sabbir watched the first voices again and said they fell short: "it lacks the energy, the expression... match the energy with expression, make it sound like realistic voice expression". So every video needs an `act` list with one feeling for each spoken line, in the order they are spoken (title first, then each line; `chat` has no title line). Without it the kit prints FIX.
- Feelings: calm, happy, excited, proud, smug, sarcastic, side (quiet, looking away), confused, sweat (nervous), panic, shock, dead (gives up), cry, whisper.
- Act it like a comedian. Start normal, build the energy, then turn. The last line must feel the OPPOSITE of the line before it: panic then dead, happy then shock, proud then whisper. Never the same feeling twice in a row unless it is the joke. Match each feeling to what the words really mean, and to the face in a `mug` video.
- The feeling can change inside a line: `[["You now own","side"],["a BOAT?!","shock"]]`. The words in the list are what is spoken. Use ! and ? and CAPITALS on the one word that matters. Do not cut a line into more than two pieces, or leave one short word alone.
- Dry lines need time. Use three `pairs` in `means`, not four, so the punchline can breathe. Shorter lines are always better than faster lines. Keep the printed pace under 1.3.
- After it is made, run `python3 social/listen.py video.mp4`. It writes the words that can really be heard. If a word is wrong or missing, change that line or its feeling and make it again. (Small slips like "all right" for "alright" are fine.)

# Older picture posts

## Funny pictures (the main style since 29 December 2026)
`node social/funny.js posts.json out` makes one 1080x1350 picture for each post, in green, gold and cream. Copy `social/funny/samples.json` and change the words. It prints `ok` or `FIX:` for each picture. Fix every FIX, then look at the picture yourself.
- `board`: a station departures board. Five rows of [time, words, status, ok/late/no]. Words under 16 letters, status under 10. Title two lines at most. `note` under 65 letters.
- `dictionary`: a dictionary page. Five or six entries in ABC order, `mark: true` on the funniest one. `from` and `to` are the first and last words.
- `quiz`: a title, four options under 28 letters and a drawing. `answer` is 0 to 3 and shows a tick. For a REAL question use `"answer": -1`, so the answer is not given away, and put the answer in the notes for Sabbir.
- `drawing` is a file in `social/funny/`. `chair` exists. Draw a new one as SVG in the same style: gold lines (#DDBF80, 4 wide), dark green fill (#1B4632), one brick red part (#A5463A), viewBox about 520x430.
- `bingo`: 12 squares under 45 letters and three scores [range, funny name]. People count their own score.
- `fill`: one sentence with `____` in it and up to three funny examples under 45 letters.

- `sign`: `"style": "road"` is a road sign with six rows of [place, miles], the last one is the joke. Without a style it is a screwed-on notice with a short title and four or five `lines`, the last one in gold is the joke.
- `chat`: a phone chat. `who`, `status`, and six messages of ["me" or "them", words]. The learner ("me") is polite and clever.
- `receipt`: seven items of [words, number], a `total` and a `thanks` line.
More drawings for `quiz`: `biscuit`, `pencil`. See `social/funny/pack-1.json` for good examples of every type.

## Interactive videos, 17 seconds, with music (since 29 December 2026)
`node social/funny-video.js video.json out stills` draws test frames into `out/tmp`. Look at them, then run it again without `stills` to make the mp4. Copy one of `social/funny/video-guess.json`, `video-board.json` or `video-pause.json`.
- `guess`: title under 60 letters, four options under 30 letters, a countdown, then the answer and a `reveal` line under 75 letters. Good for real questions and for silly ones.
- `board`: four or five rows of [time, words under 14 letters, "On time", "ok", new status under 11 letters]. Every status changes at the end, and that is the joke.
- `pause`: people press pause and get one of the `items`. Use 13 or 17 items, never a number that 2, 3 or 5 goes into, each under 40 letters.

## What to make today
`python3 social/today.py` gives the two ideas and the types for the day.

Jokes already used: small talk departures (weather, more weather, late bus, let's meet up, your feelings), the honest dictionary (chilly, not bad, pop round, quite good, right, sorry), saying sorry to a chair, "How British have you become?" bingo, "I knew I lived in Britain when I", "I will bear it in mind", British summer plans, British excuses, everything in `pack-1.json`, fake British events (speed queueing), silly opinions to defend, tonight's study plan, everything in `video-examples.json`. Do not use them again.

## The older square pictures and the video
Makes two 1080x1080 pictures and one vertical video of about 30 seconds from one file, `week.json`. No paid service. Not part of the website.

1. `sh social/setup.sh` (once per machine)
2. Copy `social/week.json`, change only the words
3. `sh social/run.sh mine.json out`
4. `node social/make.js mine.json out stills` draws eight test frames into `out/tmp` (after music.py has run)

Picture types: `quiz` (4 items under 26 letters), `steps` (3 pairs, line under 30 letters), `compare` (left and right: small text, big text, small text).
Colours: sand, blush, blue, sage. Spots (pictures): cards check cup finder guard level listen mic mock notes planner speak.
Title: at most two lines of about 20 letters.
Video: `question` under 60 letters, `weak` under 16, `after` under 24, `title` under 18, three `steps` with `line` under 34 letters, `ask` under 18, `end` under 30. No voice: Sabbir did not like the computer voices, so do not add one. The video is always 30 seconds, with our own music.

## Example names
When a post, picture, video, form or message needs an example person, call her **Miss Begum**. Do not use Amina, Sarah or other made-up names. She is only an example: never write a review, quote or success story in her name.
