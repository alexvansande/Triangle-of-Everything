# Wavelengths, take two: script to record (2026-12-03)

The author, 2026-12-03, after the full render of take one: explain each part better, especially the end. "The log
scale right now feels rushed and uninteresting; the different shapes, the oval, the rings, the spheres in different
sizes is what makes it more interesting." Also explain the X-ray corona, the microwave colours and the radio Earth,
and point at things with arrows and labels as they come up: the black holes, the Sahara's dust on its way to South
America, the Amazon.

Take one ran 370 words in 2:20. This one is about **450 words**, about 2:51 at the same pace (2:36 without the bracketed lines), under the 3:00
limit with the credits. The lines in *[brackets]* are the first to go if it runs long.

**On screen** lines are the arrows and labels to add (none exist yet; they'd be built in the explorer). Screenshots
are in `video/short-09-wavelengths/take2-shots/`.

---

## Part 1: Earth and the sky, band by band

> This is Earth, and the stars behind it, in the light our eyes can see. But that's only a thin slice of all the
> light there is.

> *[Colour isn't out there in the world. It's a label our brain puts on a wavelength.]* If our eyes were tuned a
> little towards the infrared, forests like the Amazon would light up: leaves reflect infrared.

**On screen:** "the Amazon", arrow to the red forest (the camera already faces it here).

> Tuned the other way, we'd see ultraviolet, and Earth's dust. This cloud is the Sahara, blowing across the
> Atlantic. *[Every year, millions of tonnes of it fall on the Amazon, and feed it.]*

**On screen:** "the Sahara" on the desert, an arrow along the plume over the Atlantic, "towards South America".
(The camera turns from the Amazon to Africa.)

> In X-rays, Earth goes dark: our air stops them, luckily for us. All but this ring: the northern lights, where
> electrons from space crash into the air, and glow in X-rays too.

**On screen:** "the northern lights" at the glowing ring on the limb.

> And the sky lights up with gas at millions of degrees, and dead stars eating their companions.

**On screen:** "a black hole eating a star" at Cygnus X-1; "gas at millions of degrees" on the glow.

> In gamma rays, our galaxy glows where cosmic rays smash into gas. And those dots are black holes, feeding at the
> centres of other galaxies.

**On screen:** "black holes" with arrows to two or three bright blazars (3C 454.3, 3C 279), not the brightest dot,
which is the Vela pulsar.

> Back down, in infrared we see heat: warm deserts glow, cold cloud tops are dark. And in the sky we see through
> the dust, to the centre of our galaxy.

**On screen:** "the centre of the Milky Way".

> Further down, the dust itself: cold clouds where new stars are born.

**On screen:** "Orion" or "Ophiuchus" on a dust cloud, whichever is in frame.

> In microwaves, green is the ground's own warmth. The sea reflects microwaves, so it looks cold. Red is oxygen,
> high in the air, warm over the Arctic's midnight sun. And the sky is filled with the oldest light there is: the
> afterglow of the Big Bang.

**On screen:** "the Arctic: 24-hour sun" at the red cap; "the Big Bang's afterglow" on the sky.

> In radio, the land glows white, and the sea hides under water vapour. *[In the sky, electrons spiral through our
> galaxy's magnetic field.]*

**On screen:** "water vapour" over an ocean.

## Part 2: where the light comes from (slower, with the shapes)

> But all this light comes from very different distances. So let's put it on a log scale. If Earth is this big,
> the Moon is one light-second away. The Sun, eight light-minutes. The nearest stars, a few light-years. Our
> galaxy's centre, twenty-six thousand. And the edge of the observable universe, forty-six billion.

**Picture:** the same zoom, slower, holding at each named ring; on "our galaxy's centre" the cloud tilts until the
Milky Way's disc is edge-on (shots `zoom-submm-*`).

> Now, where does each kind of light come from?

> Visible light makes a ball: stars all around us, but only a few thousand light-years deep, because dust hides
> the rest.

**Picture:** the round grey ball (shot `log-vis`).

> Infrared sees through the dust, so the ball stretches into a flat oval: the disc of our galaxy.

**Picture:** the blue oval, wider along the disc (shot `log-k`).

> The cold dust is a thin ring: the Milky Way's plane, seen from inside. And far behind it, the oldest light there
> is.

**Picture:** the white ring round the blue ball, inside the red shell of the Big Bang's afterglow (shots
`log-submm`, `log-submm-edge`). The best one: hold it.

> Radio and gamma rays fill a puffier cloud, where cosmic rays rise above the disc. And beyond it, black holes in
> other galaxies.

**Picture:** the cratered cyan cloud and the red dots out at billions of light-years (shot `log-gamma`); radio's
green cloud and blue shell (shot `log-radio`).

> X-rays reach further still: a glow from countless distant black holes.

**Picture:** the big green shell (shot `log-xray`).

> Every wavelength is a different window. And each one shows a different universe.

---

## What changed from take one, and why

- **The Amazon line** names the forest in the picture. The colour-as-a-label line is now optional (first to go).
- **Ultraviolet**: the Saharan dust plume is the main thing in that map (OMI's aerosol index, 2024-06-15: the
  plume leaves West Africa around 15–25° N and reaches about 50° W, mid-Atlantic, by that day). The optional line
  closes the loop with the Amazon.
- **X-rays**: the ring on the limb is the aurora. The explorer has no X-ray map of Earth; the ring is a model of
  the two auroral ovals, which are what X-ray satellites (PIXIE on Polar) actually see. It glows most on the edge
  of the globe because there you look along the thin layer.
- **Microwaves**, with the colours as the explorer mixes them at that line:
  - **red** is 57 GHz, oxygen in the lower stratosphere (~17 km): warmest over the Arctic in June's 24-hour sun,
    coldest over Antarctica's polar night;
  - **green** is 89 GHz, the ground's and clouds' own glow;
  - **blue** is the GPM GMI composite (rain, ice clouds, sea ice).
- **The blue sea in microwaves is partly a colour-map effect.** The GMI map is a NASA colour picture read as
  brightness, and its colours make the cold sea bright. The real sea is dark at these wavelengths: water reflects
  microwaves, so it shows the cold sky. The narration says what's physically true ("the sea looks cold"). To make
  the picture agree, the GMI map would be swapped for real brightness temperatures (to do: ask).
- **Radio**:
  - **red and green** are Earth's radio glow at 73 and 21 cm: dry land is bright, the sea dark;
  - **blue** is water vapour at 1.3 cm, which over the sea is what shows, so the land is white and the sea blue.
- **The log scale**, from the explorer's own depths:
  - **visible:** Gaia stars, mostly within a few thousand light-years (dust stops the rest), so a ball;
  - **near infrared:** 2MASS, through the dust to the bulge at 26,000 ly, so the ball stretches along the disc
    into an oval;
  - **dust:** a thin layer, about 300 light-years thick, so a flat ring in the plane;
  - **radio synchrotron:** a thick disc about 3,000 light-years high (a model);
  - **beyond:** the Big Bang's afterglow at 46 billion ly, the X-ray background (mostly unresolved distant
    feeding black holes) at about z = 1, and blazars and radio galaxies at their redshifts.
- **The last part was rushed** because the zoom from 1 ly to 46 Gly took about 4 seconds and the cloud was always
  seen face-on, so every band looked like a disc. The new version names the galaxy's centre, slows down, tilts the
  cloud edge-on, and gives each shape its own line.

## Fact check of this script

- **Right:**
  - the Moon 1.28 light-seconds; the Sun 8.3 light-minutes; the nearest star 4.24 ly; the galaxy's centre about
    26,000 ly; the edge of the observable universe 46 billion ly;
  - plants bright in the near infrared; bees see ultraviolet.
- **Right:** Saharan dust crosses the Atlantic every summer. About 180 million tonnes leave Africa a year, and
  about 28 million tonnes fall on the Amazon basin, bringing phosphorus the forest needs (Yu et al. 2015,
  CALIPSO). "Millions of tonnes" is safe.
- **Right:**
  - auroral X-rays are bremsstrahlung from electrons hitting the upper air at about 100 km;
  - "electrons pouring in from space" rather than "from the Sun": they come from the magnetosphere, energised by
    the solar wind.
- **Right:** the Arctic's lower stratosphere is warm in June (round-the-clock sunlight on ozone), Antarctica's is
  the coldest place in the air in its winter night.
- **Right:**
  - the gamma-ray dots outside the plane are mostly blazars;
  - the cosmic X-ray background is mostly unresolved active galaxies;
  - Cygnus X-1 is a black hole pulling gas off a blue supergiant companion.
- **Careful:** the brightest gamma dot is the Vela pulsar (a neutron star), so the "black holes" arrows go to
  blazars.
- **Careful:** the dust ring and the radio cloud's shapes come partly from models (a dust layer where Gaia has no
  measurement, a synchrotron disc). The shapes are right in kind, not measured point by point.
