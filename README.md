# neon-minimalism

A Claude skill that turns a cheap, AI-made landing page into one that looks like a car ad: one subject, one color, one
light.

| Before | After |
|---|---|
| ![Before: the car small on the right, a glowing blue button, a label above the title, boxes around the numbers](examples/velox-before.jpg) | ![After: the car in the middle on black glass, its name huge behind it, one blue neon tube lighting the whole page](examples/velox-after.jpg) |

It works for anything you can cut out of a photo: a car, headphones, a bottle, a shoe, a person.

The same cheap page, given to the same AI twice: once with the look described in a sentence, once with this skill (one run
each).

![Top left, the cheap original. Top right, what the AI made without the skill. Below, what it made with the skill, on desktop and phone](examples/with-and-without.jpg)

## The idea

A glow needs something that makes it. AI pages put glows everywhere (behind the photo, around the button, on the text)
and nothing on the page is the light. So tell the AI what look you want **and where the light is coming from**, because
if you don't, it guesses. Here the light is one neon tube plugged into the subject, and everything else you can see is
lit by it.

## The six steps

1. Cut the AI tells: the glowing buttons, the gold text, the little label above the title, the boxes around the numbers.
2. Put the subject in the middle and make it bigger.
3. Make the title the subject's name, huge and slanted, and run it behind the subject.
4. Pick one color. Everything else is black or white.
5. Stand it on a black glass floor that reflects its lights, so it stops floating.
6. Plug in one neon light, and let it light the whole page.

## Install

Claude Code:

```bash
git clone https://github.com/adrianpartain59/neon-minimalism ~/.claude/skills/neon-minimalism
```

Any agent that reads skills from a folder works the same way: put this repo where it looks for `SKILL.md`.

## Use

Open your project and ask:

> Use the neon-minimalism skill on my landing page.

You need one picture of your subject, cut out on a transparent background. Dark ones work best.

## Try the template

```bash
cd ~/.claude/skills/neon-minimalism/assets && python3 -m http.server 8000
```

Then open http://localhost:8000/template.html. Change `--neon` at the top of the file and the whole page changes color:

![The same page in five colors](examples/colors.jpg)

You draw the light as one line (`data-tube`), and the script works out what it lights: the subject's edges that face it,
the letters, the wall, and the reflection in the floor. No libraries, no build step.

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | The steps the agent follows |
| `assets/template.html` | The whole look in one working file |
| `references/look.md` | Every part explained, and how to fit it to your subject |
| `references/tells.md` | The AI tells and what replaces each one |
| `scripts/tells.py` | Finds the tells in your code: `python3 scripts/tells.py <dir>` |
| `scripts/shot.mjs` | Desktop and phone screenshots, plus what's wrong in them (a second color, sideways scroll, tiny text): `node scripts/shot.mjs <url or file>` (Node 22+, Chrome) |

Velox, Showroom, Mirage and Hush are made up. The car and the person are generated pictures, and the headphones are drawn
in SVG. The fonts
(Barlow Condensed and Barlow Semi Condensed) load from Google Fonts under the OFL.

The car page was picked from twenty versions made with [Tenfold](https://github.com/adrianpartain59/tenfold), a skill that
makes variations of any screen. This skill is that page turned into steps you can repeat. Also see
[cyberpunk](https://github.com/adrianpartain59/cyberpunk), the same idea for a different look.

Made by [Adrian Partain](https://github.com/adrianpartain59). MIT licence.
