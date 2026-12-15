# The look, part by part

Everything here is live in `assets/template.html`. Sizes are in design pixels on a 1440 x 810 screen (390 x 844 on a
phone); `--u` turns them into real ones.

## The subject

Best first:
1. A cutout PNG or WebP of the product, dark, lit from the edges, with a light of its own (headlights, an LED, a screen).
2. A photo on black. Cut it out anyway: the title has to show around it.
3. A bright photo on a busy background. Cut it out, then darken it, or ask for another picture. A light product can work,
   but the tube then has less to do.

Front-on and symmetrical is easiest, because the tube can go from one side to the other. If they generate one, a prompt
that works: "Studio product photo of [subject], front view, perfectly symmetrical, matte black, almost silhouette, thin
white rim light on its top edges, its own lights on, nothing else lit, transparent background."

Some generators paint a fake gray checkerboard instead of transparency: check that the corner pixels have alpha 0.

Hair and smoke can stay see-through. Crop the cutout tight: empty space around it counts as part of its size.

## The knobs

| Knob | What to set |
|---|---|
| `--neon` | The one color. Any saturated color works: blue, red, amber, green and violet are all tested |
| `--w` | The image's width on a 1440 x 810 screen |
| `--ground` | Where the subject's lowest point stands on that screen. Its shape and lowest point are measured for you |
| `--horizon` | Where the wall turns into floor. Keep it above `--ground`, behind the subject |
| `--base` (on a word) | The line its letters stand on |

Each layout starts here. The values are in the template; the phone ones are in its media query, for a 390 x 844 screen.

| Class | Desktop `--w` / `--ground` | Phone `--w` / `--ground` | Tested with |
|---|---|---|---|
| `neon` | 760 / 640 | 400 / 560 | a 4:3 image |
| `neon`, a wider image | 900 / 640 | 400 / 495 | a 3:2 image of a car |
| `neon tall` | 345 / 725 | 205 / 528 | a 7:15 image |
| `neon cropped` | 500 / 905 | 320 / 625 | a 2:3 image |

For an image of another shape, change `--w` until the subject has the same height on the screen: its height is `--w`
divided by the image's width / height. In `cropped`, `--ground` is past the bottom of the screen on purpose, so the photo's
cut edge never shows.

## The tube

`data-tube` is an SVG path in the image's own pixels, so you can read the points off the image. It can leave the image's
box. `A r r 0 L 1 x2 y2` draws the arc. Pick how high the tube rises above its two ends, then:

    half = half the distance between the two ends
    r    = (half * half + rise * rise) / (2 * rise)
    L    = 1 if rise is more than half, else 0

Ends 1036 apart and a rise of 320 give `A 579 579 0 0 1`. For an oval, use two different radii. Check that the top of the
tube stays on the screen.

| Subject | Where the light goes | Example |
|---|---|---|
| Wide, with a gap over it (headphones, glasses) | A round arc over the top, side to side | `M 236 640 A 400 400 0 1 1 964 640` (1200 x 900) |
| Wide, front-on (car) | A lower arc over the roof, mirror to mirror | `M 250 430 A 579 579 0 0 1 1286 430` (1536 x 1024) |
| Tall and narrow (bottle, phone, lamp) | An oval arch, taller than it is wide, from one side to the other about two thirds down | `M 230 1000 A 300 520 0 1 1 470 1000` (700 x 1500) |
| A person, chest up | A round arc behind the head, its ends on the shoulders about 70% down, so a wide gap stays open under it | `M 330 1050 A 500 520 0 1 1 790 1050` (1024 x 1536) |
| Long and low (shoe, keyboard) | A low arc from heel to toe | |
| No good side points | A straight bar behind it with both ends hidden | |

Put both ends where the image is fully solid and about 5% of its width inside the outline. Hair, smoke and soft edges
don't hide anything. The short dark sockets at the two ends may peek out: they are what the tube plugs into.

If the arc closes into a ring, move the two ends further apart or give it less rise.

How it is built, back to front: three blurred strokes (30, 10 and 3 px) screened onto the room, an unlit glass tube, then
the gas in three strokes: the neon color, a paler one, and a nearly white core. The white core is what makes it read as a
light instead of a colored line.

If the image already has a strong light in it (a glowing visor, a lit screen), let `--neon` match its color, so it
looks like the same light.

## The words

Barlow Condensed, italic, 800, uppercase. Each is drawn twice: unlit (always there) and lit (faded in with the tube),
both filled with a radial gradient centered on the tube's crown. The script picks one size that fits both words, and aims
the gradient. `data-t` must match the text.

- Two words: `.word.first` and `.word.second`. One word: a single `.word.only`, with no second span.
- Move `--base` until the subject covers the edge of one or two letters. When it stands in front of a middle letter
  (a one-word name nearly always has one), raise the word until the top of that letter shows over it.
- Three words or more: use the short name the owner says out loud.

## The floor

No line where it meets the wall: the gradient just gets darker. `.shadow` sits under the contact point. `.mirror` is
computed: the subject's pixels brighter than about a quarter, flipped, smeared and faded. A subject with nothing bright
on it has no mirror, which is right for black glass.

## The rim

The script walks the subject's outline and lights each edge that faces the nearest bit of tube, fading with distance: a
thin near-white line and a wide soft one in the neon color. It only shows on a clean cutout. A fuzzy or leftover-
background edge turns into a white outline, so fix the cutout, or lower `.rim` with `opacity`.

## Text

Five styles with the giant word: brand, links, one line, the button, the facts. Barlow Semi Condensed (Google Fonts,
OFL). Uppercase and tracked for links and labels. The links' last item may keep a thin outline if it's an action.

Contrast: white on this room passes AA everywhere. Keep text off the lit part of the wall and off the letters.

## Phone

Brand and one action on top, the name above and beside the subject, then facts, the line and a full-width button. Links
hide (keep the project's own menu if it has one). If the facts land on the subject, move the subject up with `--ground`
before you shrink anything.

## Ignition

1.25 s: on, off, on, then the light grows out. Once, on load. It is off for people who ask for reduced motion, and the
page lights itself after 2.5 s even if a font or the image is slow.
