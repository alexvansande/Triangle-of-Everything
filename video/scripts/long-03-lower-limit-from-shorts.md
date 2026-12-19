# Long video 3, "The Triangle of Everything: The Lower Limit", from its Shorts (plan, 2026-12-13)

The author, 2026-12-13: "the video Triangle of Everything: the lower limit can be planned from the others, since the
microscopic world, to the heat death". The two new videos (This is a temperature chart, From 0 to Bang) begin the
next part and stay out of this one.

The third long video, after The Upper Limit (the black hole line) and The Outer Limit (the universe's size): the
third edge, where a thing is as small as its own wavelength. Below, the five Shorts as they are cut now (the words
from each take's `words.json`), in the long video's order, in the same form as `long-02-from-shorts.md`.
~~Struck~~ passages are a Short's intro, recap or hand-over, with a note on what could stand in their place.

| Chapter | Short | Length | On YouTube |
|---|---|---|---|
| 1 · From us down to DNA | `short-06a-living`, The Microscopic World | 1:34 | Tue 2026-12-22 |
| 2 · The atoms | `short-06b-atoms`, The Periodic Table | 2:56 | Tue 2026-12-29 |
| 3 · The third edge | `short-06c-compton`, The Smallest Anything Can Be | 2:22 | Tue 2027-01-05 |
| 4 · Light, all of it | `short-09-wavelengths`, What If We Could Extend Our Vision? | 2:54 | Tue 2027-01-12 |
| 5 · The thermometer, down to the heat death | `short-08-coldest`, The Coldest Temperatures | 2:45 | ready for Tue 2027-01-19, not uploaded yet |

Five chapters: 12:31 as the Shorts stand, about 11:25 with the struck passages out (they add up to 1:06). An opening
and a closing line would bring it back to about 12 minutes. (The Upper Limit is 19:11, long video 1 is 6:11.)

## Draft 1 (2026-12-13), joined from the cuts: 12:04

The author, 2026-12-13: joined, with the wavelengths chapter, out after The Coldest Temperatures; "cut the intros, cut
the outros, and if there's anything you'd like to suggest on the video, just add it on the captions as if I had said
it"; the music of one chapter runs into the next.

Built from the five rendered videos (the 1080p renders; The Microscopic World from its 720p copy), with
`video/plans/long-03-lower-limit/draft-build.py` (its beds are each take's sound without the voice,
`SOUND_STEMS=1 scripts/narration-sound.py` on a copy of the take):

| At | What |
|---|---|
| 0:00 | The opening: the intro of The Smallest Anything Can Be, with its voice (the three limits, "the limit of how small something can be") |
| 0:21 | *caption only:* "To get there, we start with us." |
| 0:24 | 1 · The Microscopic World, whole |
| 1:58 | *caption only:* "Let's keep going down, below the molecules." |
| 2:01 | 2 · The Periodic Table from "Here we have the atoms" |
| 4:46 | *caption only:* "But let's go back down, below the atoms." |
| 4:50 | 3 · The Smallest Anything Can Be from "Down here, physicists…"; it ends on "And light has its own story to tell" ("on the next video" cut) |
| 6:52 | 4 · What If We Could Extend Our Vision?, whole |
| 9:45 | *caption only:* "On the chart, all that light lives on one line: the third edge." |
| 9:51 | 5 · The Coldest Temperatures from "But there's yet another twist", to its end card |

The caption-only lines are the suggestions: each sits on the last picture of the chapter before, held with a slow
push, while that chapter's music carries on and the next one's comes in under it. All end cards but the last are out.
Known rough edges: the piano track starts again at chapters 1 and 4 (they open at their take's first second); the end
card credits only the last chapter's music; "the Hubble radius" in the opening.

## Draft 2 (2026-12-13), horizontal: 12:04

The author, 2026-12-13: "Long videos are horizontal not vertical". Draft 1 was the vertical renders joined; draft 2
is a real 16:9 cut, `video/cuts/long-03-lower-limit.json` (`python3 scripts/narration-cut.py long-03-lower-limit`,
then `scripts/narration-draft.sh long-03-lower-limit`): the same pieces and joins, each shot laid out for the wide
frame by the player, each chapter's music carried over the gap into the next by the cut tool. The suggested lines
are the pieces' `say` (captions only, listed in words.json `said`), over gaps of 3.4, 3.4, 3.8 and 5.4 s (1 s
before the wavelengths chapter); at each join into the middle of a take the camera glides to the next framing
(`carry: "glide"`). The wavelengths chapter's Earth and dial now come in only with their chapter, and the
thermometer chapter's `chartTemps: false` only from its start (`cutCues` in src/narration.js). The end card credits
both music tracks. `draft-build.py` (draft 1) is kept for the record only.

| At | What |
|---|---|
| 0:00 | The opening (The Smallest Anything Can Be's intro, to "how small something can be") |
| 0:20 | *caption only:* "To get there, we start with us." |
| 0:24 | 1 · The Microscopic World, whole |
| 1:58 | *caption only:* "Let's keep going down, below the molecules." |
| 2:01 | 2 · The Periodic Table from "Here we have the atoms" |
| 4:47 | *caption only:* "But let's go back down, below the atoms." |
| 4:50 | 3 · The Smallest Anything Can Be from "Down here, physicists…" to "…its own story to tell" |
| 6:51 | 4 · What If We Could Extend Our Vision?, whole |
| 9:45 | *caption only:* "On the chart, all that light lives on one line: the third edge." (over the chart's own line of light, X-rays to radio) |
| 9:51 | 5 · The Coldest Temperatures from "But there's yet another twist", to the end card |

## The line through it

One way down: from a human, along the water line, to the cell, the molecule, the atom; then off the matter line onto
the edge itself, where particles and light live; then along that edge, by wavelength, by energy and by temperature,
to its far end, the coldest and largest thing there can be. The video starts at us and ends at the bottom corner.

- Chapters 1 and 2 are the way down the diagonal of ordinary matter. Chapter 2 ends looking up at the neutron star,
  which is the only step back; chapter 3 then starts "down here", so it reads as a glance up and a return.
- Chapter 3 is the edge: mass as energy, size as wavelength, why nothing is under the line, the photon, and the
  place where the matter line meets it (the electron, gamma rays).
- Chapter 4 is the one that is not on the chart (the spectrum explorer, the sky by wavelength). It is the detour
  the Short before it announces ("light has its own story to tell"). It is also the longest; see the open questions.
- Chapter 5 comes back to the chart, reads the same edge as a thermometer and walks it down to the corner.

## Before it is recorded or joined: open notes

- **An opening** (20 to 30 s) is to write. The Short of chapter 3 has it almost whole, struck there: the chart is
  bound by three limits, two of them done in the last two long videos, and this is the third, "the limit of how small
  something can be". Said first, and then "to get there we start with us", it sets up the whole way down.
- **The ending lands already**: "a clock cannot tick, and time, in many ways, stops existing." A closing line is only
  needed if the video should point at what comes next (the temperature chart: the same edge, turned upright).
- **Chapter 5 and the new part overlap.** The Coldest Temperatures already says "this chart is also a thermometer",
  shows the water window in the infrared and fire shining in visible light. This is a temperature chart says the same
  three things in its first 40 seconds. As the long video's last chapter and the next part's first video they will be
  seen back to back; one of the two could lose its fire and infrared lines. (Your call; I would leave the long video
  whole and trim nothing until the temperature chart is recorded again.)
- **"The Hubble radius, which nothing can be bigger"** (chapter 3's intro): the edge's name since The Outer Limit is
  the cosmic event horizon. It only matters if the intro is used for the opening.
- **"About 3 degrees kelvin"** (chapter 5): 2.7 K, and kelvins have no degrees; fine as spoken, to fix only if the
  line is read again.
- **The Periodic Table** is the cut uploaded for Dec 29; if its second half is recorded again, chapter 2 changes with it.

## Open questions for the author

1. **Read again or joined?** The Upper Limit was recorded new from its Shorts' transcript. This one could be the
   same, or the five cuts joined as they are with an opening recorded for it; the takes are from four different days
   and two rooms, so joined they will not sound like one sitting.
2. **Is the wavelengths chapter in?** "Since the microscopic world, to the heat death" could mean all five or the
   four that stay on the chart. Without it the video is about 8:30 and never leaves the triangle; with it, the
   line "light has its own story" gets its chapter.
3. **When.** The last of its Shorts with a date is Jan 5; The Coldest Temperatures has none yet (next free Tuesday
   Jan 12). The long video would follow the last one.

---

## 1 · From us down to DNA: The Microscopic World (`short-06a-living`, 1:34)

This is a human, about 2 meters tall and around 100 kilos. In a log chart, that's probably close enough, and we are also measuring everything as if we are a perfect sphere. Our ruler shows all sorts of units, but in metric, it fits nicely because one gram of water fills one cubic centimeter, so water lands on this diagonal line. Everything to its left is denser and sinks, like this meteorite, and everything to the right will float, like a soccer ball. Most animals will live on this narrow band along the line, because we are mostly water, and as we go down we reach the smallest insects, ants, ladybugs, and tiny moths. This is a single grain of sand, and now we are among the microorganisms, tardigrades, amoebas, and a grain of pollen. Further down a red blood cell, about seven thousandths of a millimeter wide. Then bacteria. Notice that almost all of microbiology sits just a little bit to the left of the water line. That's actually very useful, it's why a centrifuge works. Spin them fast enough and cells and viruses, being denser than water, sink to the bottom. Our chart is also a chart of sciences. Above this line we have biology, below it we have chemistry. Molecules, the ribosome, antibodies, hemoglobin, and what makes every one of us, DNA. And in between those, right on the line, we have viruses. Biologists don't count them as alive, but they are far more than simple chemistry.

## 2 · The atoms: The Periodic Table (`short-06b-atoms`, 2:56)

~~This is a map of every single thing that has ever existed plotted by mass and size. And down here you're gonna find something familiar yet very surprising.~~ *[the Short's intro, 8 s; chapter 1 ends on DNA and the viruses, so carry on down: "Below the molecules, we have the atoms."]* Here we have the atoms. Here's hydrogen. For any atom, the mass comes almost all from its nucleus, but the size comes from its cloud of electrons. Add a second proton, and with two neutrons to hold it together, you get helium, four times the mass. But that extra charge pulls the electrons in closer, so helium is actually smaller. Add one more and you get lithium. But there's no place for the third electron, so it has to start a new shell, and it balloons out in size. And that keeps happening. With every proton, atoms get heavier, and smaller and smaller until a new shell starts and they balloon out again. Bigger and smaller, over and over at periodic intervals. This is where the periods of the periodic table come from. This is the poster you probably saw in your wall in the science class, although you've probably seen it upside down. The colors here say something important. Blue and green are elements that give off energy when they fuse, and it costs energy to split. Brown and red are the opposite. The glowing ones are radioactive. They break down by themselves and give off heat and radiation. And in the grey middle is iron. Iron is where the nucleus hold on the tightest. Lighter atoms give off energy by fusing towards it, heavier ones by splitting towards it. Elements up to iron are forged in the cores of stars. The biggest star burns helium, then carbon, and so on. All the way up to iron. The ones beyond iron need something stars can't give them, a flood of neutrons. Some are built slowly in old giant stars, but the rarest, like gold, platinum, and uranium, needs two neutron stars colliding, so a nuclear power plant actually runs on dead stars. Some atoms do stand out, like this outlier here, is palladium. It's a metal, but it's almost as compact as a noble gas. Down here are the lanthanides, gold and silver, and past here every element is radioactive. And this here is the heaviest element we've ever made, oganesson. It only lasts a fraction of a second. It is believed that if you add enough protons and neutrons together, there might be an island of stability, but we've never reached it. But we do know that if you pack together as many neutrons as there are atoms in the Sun, then gravity will hold them together. This giant nucleus will be the heaviest element of all, except it's not on the periodic table. It's way up here, and it's called a neutron star.

## 3 · The third edge: The Smallest Anything Can Be (`short-06c-compton`, 2:22)

~~You can make a map of every single object that has ever existed by plotting them on a chart of mass and size. This chart will be bound by three limits. The black hole line, which nothing can be more massive. The Hubble radius, which nothing can be bigger. And today, we're going down to the third edge, the limit of how small something can be.~~ *[the Short's intro, 22 s. The three limits are the long video's own opening (see the notes); here the chapter can start on "Down here, physicists don't weigh things in grams."]* Down here, physicists don't weigh things in grams. They weigh them in electron-volts. Electron volts is actually a measure of energy. But energy, as Einstein famously discovered, is equivalent to mass through the speed of light squared. At this level, you learn that everything that has energy is vibrating, and every particle that vibrates has its own wavelength. For a particle, a wavelength is a measure of size. That's why it also sits on the horizontal line. The more energetic the tighter is the wavelength, the less energetic the longer the wavelength. This creates this downwards slope, nothing can exist below the line, because in order to squeeze something you need to add more energy, and that new energy will just create new particles. And down here you see a very special particle, a photon. Every one of those wavelengths represents a different type of light, from gamma rays to visible light, to radio waves. So we have those two interesting lines. One contains particles and light, and the other contains all ordinary matter. And if you extend this line, you see that where it meets is roughly on the gamma ray or X-ray border. Why there? Because ordinary matter is only as dense as its atoms, and every atom is as big as its cloud of electrons. So this line of ordinary stuff is really drawn by the electrons, and if you follow it down it lands right next to the electron itself. And this is also where matter turns into light. When a radioactive atom decays, a little bit of its mass becomes energy, and some of it will come out as gamma rays, right around here. When an electron meets its antimatter twin, they turn completely into light. Two gamma ray photons, each with exactly the electron's energy. ~~And light has its own story to tell on the next video.~~ *[the Short's hand-over; in the long video the next chapter simply starts]*

## 4 · Light, all of it: What If We Could Extend Our Vision? (`short-09-wavelengths`, 2:54)

Have you ever thought that maybe for a dolphin they can hear the colour red? For a dog maybe blue is a kind of smell. Colour isn't real, it's just a label our brain puts on a frequency. Bees can see the ultraviolet, so why can't we? So let's see what happens if we stretch our vision. Blue now goes all the way to the ultraviolet, and red all the way down to infrared. And in deep blue you can see the dust from the Sahara blowing across the ocean, bringing nutrients to the Amazon. And the Amazon now shines bright red because plants reflect a lot more infrared than they ever reflected green light. And what if you could see all frequencies of light? We are now stretching the rainbow from radio waves to gamma rays. Earth glows, the northern lights shine an X-ray, and the whole sky lights up. But it's a bit hard to make sense of from here because all light comes from very different distances. Some of it is a few light years away, some of it is from the other side of the universe. So let's step out and look at it from the outside. This is now a log chart of distance. Each circle is a thousand times farther than the one before. One light year, a thousand, a million, a billion light years. Gamma rays are in violet, the highest frequency. They come from a haze around our galaxy where cosmic rays smash into gas, and from black holes from distant galaxies, the dots fall out. And in indigo now we see the X-rays, from gas falling into black holes in galaxies far far away, and on Earth we can now see the northern lights. Ultraviolet in blue comes from hot young stars, all close by, because dust blocks ultraviolet even more than visible light. And on Earth we can see that dust. And green, our visible light. Along our galaxy we can only see a little bubble of a few thousand light years because of the dust. Infrared in yellow is that warm dust and cool stars reaching much further along the disk of our galaxy. Infrared is also heat and because land and water give off heat at different speeds, we can clearly see the division of the continents and the oceans. And now microwaves in orange are the cosmic background, the oldest light you can see. This is a light that has been traveling toward us since light could travel at all, and it's all around us. It forms our outer shell. And radio in red is the longest waves, coming mostly from inside our own galaxy. On Earth, the continents themselves glow in radio, while the oceans stay cold and dark. We might never know if the blue I see is the same blue you see, but we do know that for every kind of eye we see a completely different universe.

## 5 · The thermometer, down to the heat death: The Coldest Temperatures (`short-08-coldest`, 2:45)

~~We started this journey with a big chart of mass versus size and saw that most ordinary matter falls on this diagonal line. It's the density of atoms. But then, through the speed of light squared, all mass is also energy. And particles don't really have a size, they have a wavelength. And because the two are inversely proportional, all particles fall on this line. And of course, we will also find light, which is both a particle and a wave. So we have a line for matter and a line for light. And where they meet is where matter becomes light.~~ *[a recap of chapter 3, 33 s; open on the twist]* But there's yet another twist. Energy is also temperature, so this chart is also a thermometer. And right here at the gamma rays the temperature is roughly a billion degrees in any unit. At this scale kelvin and Celsius are the same, And on a log scale Fahrenheit isn't very far behind. You won't find many things in the universe this hot, that's why the sky is so dark in the gamma rays. A million degrees however is much more common, we will find the outer atmosphere of stars glowing X-rays. At 10,000 you find blue stars, and at 6,000 you see our Sun, glowing brightly in the wavelengths that we evolved to see. If you take something like wood and heat it up until some pieces break off and fly up as hot gas. Some of that gas will clump into tiny specks of soot, and they glow in visible light. As they rise, they cool down, stop shining, and turn gray. That's the smoke. So fire doesn't make smoke. Fire is the smoke. Further down, and we have these tiny windows between 0 and 100 degrees Celsius. It's a short interval in which water can be liquid at our air pressure. And look where it falls, in the infrared. You, me, the walls, the ground, everything warm glows in the infrared. We are indeed luminous beings. Below zero Celsius and things still glow in the infrared, but colder still and it glides into the microwave. The whole universe is about 3 degrees kelvin above absolute zero, and its glow is the cosmic microwave background. This is a log chart and we'll never reach absolute zero, but there is a floor, it's the bottom corner of the triangle, where a particle's wavelength is as big as the universe itself. Nothing in our universe can be colder than that. And that's where the universe is heading, so big and so empty that it's barely above zero. It's the heat death of the universe, a state with so little energy that nothing can ever change anymore, a clock cannot tick, and time, in many ways, stops existing.
