# Weekly social posts

## Funny pictures (the main style since 29 December 2026)
`node social/funny.js posts.json out` makes one 1080x1350 picture for each post, in green, gold and cream. Copy `social/funny/samples.json` and change the words. It prints `ok` or `FIX:` for each picture. Fix every FIX, then look at the picture yourself.
- `board`: a station departures board. Five rows of [time, words, status, ok/late/no]. Words under 16 letters, status under 10. Title two lines at most. `note` under 65 letters.
- `dictionary`: a dictionary page. Five or six entries in ABC order, `mark: true` on the funniest one. `from` and `to` are the first and last words.
- `quiz`: a title, four options under 28 letters and a drawing. `answer` is 0 to 3 and shows a tick. For a REAL question use `"answer": -1`, so the answer is not given away, and put the answer in the notes for Sabbir.
- `drawing` is a file in `social/funny/`. `chair` exists. Draw a new one as SVG in the same style: gold lines (#DDBF80, 4 wide), dark green fill (#1B4632), one brick red part (#A5463A), viewBox about 520x430.
Jokes already used: small talk departures (weather, more weather, late bus, let's meet up, your feelings), the honest dictionary (chilly, not bad, pop round, quite good, right, sorry), saying sorry to a chair. Do not use them again.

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
