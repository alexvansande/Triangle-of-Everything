SOURCES = {"tw2": "Tiny worlds part 2 the periodic table.m4a",   # 2026-11-30, home, 8:17: up to the colours
           "p2": "Periodic part 2.m4a"}   # 2026-12-01, uploaded to the session, 4:36: the second half
TREATMENT = "plain"
# the second-half take (2026-12-01) sits closer to the mic: about 2.5 dB louder and brighter above 1.5 kHz than the first
SOURCE_FX = {"p2": "volume=-2.3dB,highshelf=f=1500:g=-2,highshelf=f=10000:g=-3"}
PAUSES = {"word": 0.25, ",": 0.4, ".": 0.7}
GAPS = {"same": 0.4, "beat": 0.8}
ROOM = True
EDL = [
 ("tw2","open", 32.56, 37.98, {'s': 32.8, 'e': 38.45}),   # This is a map of every single thing that has ever existed, plotted by mass and size.
 ("tw2","open", 45.46, 49.34, {'s': 45.3, 'e': 49.35}),   # And down here you're going to find something familiar, yet very surprising.
 ("tw2","atoms", 50.24, 50.74, {'s': 49.95, 'e': 51.25}),   # And here we have the atoms.
 ("tw2","atoms", 55.92, 56.36, {'s': 55.5, 'e': 56.4}),   # Here's hydrogen.
 ("tw2","atoms", 67.14, 72.94, {'s': 66.7, 'e': 72.98}),   # For any atom, the mass comes almost all from its nucleus, but the size comes from its cloud of electrons. (the third)
 ("tw2","helium", 75.38, 86.24, {'s': 76.3, 'e': 86.75}),   # Add a second proton, and with two neutrons to hold it together, you get helium... actually smaller. (the second start)
 ("tw2","lithium", 101.2, 108.56, {'s': 101.15, 'e': 108.92}),   # Add one more and you get lithium. But there is no place for the third electron, so it has to start a new shell, and it balloons out in size. (the third)
 ("tw2","periods", 110.34, 117.36, {'s': 110.2, 'e': 117.72}),   # And that keeps happening... balloon out again.
 ("tw2","periods", 130.12, 137.58, {'s': 129.88, 'e': 138.08}),   # Bigger and smaller, over and over, at periodic intervals. This is where the periods of the periodic table come from. (the third)
 ("tw2","poster", 167.56, 173.28, {'s': 167.5, 'e': 173.78}),   # This is the poster you probably saw on your wall in science class, although you've probably seen it upside down. (the last)
 ("tw2","colours", 187.46, 215.92, {'s': 187.45, 'e': 216.25, 'cut': [(201.30, 202.72)]}),   # The colours here say something important... heavier ones by splitting towards it. (the second)
 ("p2","stars", 16.06, 19.10, {'s': 15.85, 'e': 19.81}),   # Elements up to iron are forged in the cores of stars.
 ("p2","stars", 22.20, 28.18, {'s': 22.08, 'e': 28.67}),   # (Once hydrogen runs out, left out for length) the biggest star burns helium, then carbon, and so on, all the way up to iron.
 ("p2","neutrons", 34.18, 39.56, {'s': 34.0, 'e': 40.37}),   # The ones beyond iron need something stars can't give them, a flood of neutrons.
 ("p2","neutrons", 59.82, 68.28, {'s': 59.6, 'e': 69.13}),   # Some are built slowly in old giant stars, but the rarest, like gold, platinum and uranium, needs two neutron stars colliding. (the third)
 ("p2","neutrons", 98.28, 102.94, {'s': 99.8, 'e': 103.75}),   # So a nuclear power plant actually runs on dead stars. (the last)
 ("p2","weird", 105.66, 109.26, {'s': 105.45, 'e': 109.97}),   # Some atoms do stand out, like this outlier here is palladium.
 ("p2","weird", 112.32, 114.82, {'s': 112.22, 'e': 115.45}),   # (It's just weird: left out for length) It's a metal, but it's almost as compact as a noble gas.
 ("p2","heavy", 122.28, 124.22, {'s': 122.1, 'e': 124.91}),   # Down here are the lanthanides, gold and silver. (the second)
 ("p2","heavy", 127.96, 129.86, {'s': 127.8, 'e': 130.63}),   # And past here, every element is radioactive. (the third)
 ("p2","heavy", 132.86, 137.32, {'s': 132.8, 'e': 138.13, 'cut': [(136.3, 137.1)]}),   # And this here is the heaviest element we've ever made: oganesson. (the second "this here")
 ("p2","heavy", 138.84, 140.94, {'s': 138.7, 'e': 141.53}),   # It only lasts a fraction of a second.
 ("p2","island", 191.98, 202.58, {'s': 192.58, 'e': 203.12, 'cut': [(197.98, 201.56)]}),   # (starts after an "if it…" restart, 192.32–192.56) It is believed that if you add enough protons and neutrons together, there might be an island of stability (where the atoms will last longer: left out for length), but we've never reached it. (the second)
 ("p2","ns", 251.84, 258.78, {'s': 251.7, 'e': 259.47}),   # But we do know that if you pack together as many neutrons as there are atoms in the Sun, then gravity will hold them together. (the last)
 ("p2","ns", 262.68, 268.02, {'s': 262.5, 'e': 268.77}),   # This giant nucleus will be the heaviest element of all, except it's not on the periodic table. (kept: the author, 2026-12-01)
 ("p2","ns", 269.14, 272.22, {'s': 269.0, 'e': 272.87}),   # It's way up here, and it's called a neutron star.
]
