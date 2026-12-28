# Weekly social posts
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
