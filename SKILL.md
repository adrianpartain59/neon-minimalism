---
name: neon-minimalism
description: Use when someone wants a landing page, hero or product page to stop looking AI-made, vibe-coded, flat or cheap and it has one strong subject (a car, a gadget, a shoe, a bottle, a person), or asks for a dark, neon, glowing, futuristic, showroom or product-launch look. Also use when a page has glows with no visible source, several accent colors, or a product that looks like it's floating. Triggers include "neon minimalism", "neon look", "make it glow", "dark product page", "car ad style", "make it look expensive".
---

# Neon minimalism

One subject, one color, one light. The page is a dark room. A single neon tube is plugged into the subject, and
everything you can see is lit by it: the subject's edges, the title, the wall, the floor.

**The rule the rest comes from: every glow has a source you can point at.** Cheap pages glow everywhere and nothing is
making the light: a blurred blob behind the photo, a halo on the button. That is what an AI does when nobody tells it
where the light comes from. Put the light source on the page, then let it light things.

`assets/template.html` is a working page in this look, in one file: copy it, don't rebuild it. `references/look.md`
explains each part and how to fit it to a different subject.

## What the finished page has

| Part | What it is |
|---|---|
| Subject | Centered, the biggest thing on the page, over the title |
| Title | The subject's **name**, huge, slanted, behind the subject, so the subject covers part of a letter or two |
| Color | One neon hue, only in light: tube, wall, letters, edges, reflections. Everything else is black or white |
| Light | One tube whose two ends go behind two real points on the subject |
| Floor | Black glass that mirrors only what is bright |
| Text | White, small, at the edges: brand and links on top, one line and the button bottom left, up to three facts bottom right |
| Button | Flat white, black label, square corners, no shadow |

## Workflow

### 0. Look first
- Screenshot it: `node scripts/shot.mjs <url or file> <outdir>` (desktop and phone, with anything wrong printed under them).
- List the tells: `python3 scripts/tells.py <project dir>`.
- Find the subject image. It has to be a cutout (transparent background), dark, and big (1200 px or more). If there is
  none, stop and ask for one; `references/look.md` has what works and a prompt for generating it. Never ship a stand-in.
- Pick the layout by the subject's shape. Each one has its own sizes for desktop and phone, so start there:

| Subject | Section class |
|---|---|
| Wide, or about as wide as tall (car, headphones, shoe) | `neon` |
| Tall and narrow (bottle, lamp, phone) | `neon tall` |
| Cut off by the photo (a person, chest up) | `neon cropped` |

- Name three things before you write any code: **the subject's name**, **the color** (the one already glowing in the
  image, else the brand's), and **the two points on the subject the light plugs into**.

### 1. Cut the AI tells
Glowing buttons, gradient or gold text, the little label above the title, boxes around the numbers, emojis, filler
sentences, pill shapes. Facts inside a label or a box stay, as plain text: "Coming March 2027" becomes one of the facts.

### 2. Put the subject in the middle and make it bigger
Take it out of its card and its column. On a 1440 x 810 screen a wide subject is 700 to 850 px wide, and a tall one fills
at least 80% of the height. The copy moves to the bottom edge to make room.

### 3. Make the title the subject's name, huge, behind it
The name of the thing in the picture, not the slogan. When the brand is already in the top bar and the thing has its own
name, use that one (the model, not the shop). The slogan becomes the small line above the button (two short sentences at most). Two words split
across the subject, first one high on the left, second one low on the right; one word goes straight across behind it. The
name must still read: the subject may cover part of a letter, never a whole one.

### 4. One color, everything else black or white
Set `--neon`. Every tint on the page is that color mixed with black or white. The button is white, not the color: the
color belongs to the light.

### 5. Put it on a black glass floor
A wall that turns into near-black floor with no line between them, a contact shadow, and a mirror of the subject's
bright parts only. A `cropped` subject has nothing to stand on, so it runs off the bottom edge into the dark instead.

### 6. Plug in one light
Draw the tube in `data-tube` from one of your two points to the other, in the image's own pixels. Both ends go well
inside the subject's outline, where the image is solid, so the subject hides them (`references/look.md` has a path for
each shape). The script lights the rest from it: the edges that face it, the words (brightest next to
it), the wall, the floor. It stutters once when the page opens, then stays on. If a halo is on the page and you can't
say which part of the tube makes it, delete the halo.

### 7. Check, then show before and after
Run `node scripts/shot.mjs` again and fix everything it prints: a second color, a tube end that isn't behind the subject,
a letter the subject hides, text on the subject or on the giant word, sideways scroll, tiny text, script errors. Then
open both pictures and check what it can't:
- [ ] The light reads as a lamp plugged into the subject, not as a ring or a logo around it.
- [ ] The letters are brightest beside the tube and darker further away.
- [ ] The subject stands on its reflection, or runs off the bottom of the screen.
- [ ] Nothing else glows: no button shadow, no text glow, no blob.

Show the two screenshots side by side with one line per step.

## Using the template in a real project
- Change `--neon`, the section's class and `data-tube`, both the text and the `data-t` of each `.word`, the image and the
  copy. Only then touch `--w`, `--ground` or a word's `--base`, if something sits wrong.
- One white button. A second one becomes the underlined text link next to it (`.more`), and the top bar's button is the
  outlined last link, or goes if it repeats the white one. Replace every invented fact: never
  ship the headphones' numbers.
- In a framework, move the `<style>` block to a stylesheet, the fonts to the head, and run the script once the hero has
  mounted (in React, a `useEffect`). Work in the project's own styling system for the plain text.
- The script reads the image's pixels, so the image has to come from the same origin or with CORS headers, and the page
  has to be served, not opened as `file://`.
- Keep every link, form, button target and analytics hook as it was.
- More sections below? Same black, same type, white text, white button. The tube stays in the hero: a second light
  makes both of them decoration.

## Common mistakes

| Mistake | Fix |
|---|---|
| The glow is a blurred circle behind the subject | Draw the tube; the wall glow follows it |
| The subject stays on the right with the copy on the left | Center it; the copy goes to the bottom edge |
| The title sits beside the subject | Behind it, overlapping |
| The slogan is the giant text | The name is |
| The button is the accent color with a soft shadow | White, flat |
| The title fades from top to bottom | Light it from the tube: a radial centered on it |
| The tube is a full ring around everything, like a logo | An arc with a clear gap at the bottom, both ends behind the subject |
| The whole subject is mirrored on the floor | Only its lights; dark things don't show up in black glass |
| The room is pure black, so a dark subject disappears | Brighten the wall behind it, not the subject |
