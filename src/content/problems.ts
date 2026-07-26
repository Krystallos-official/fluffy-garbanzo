import type { Problem } from "./types";

/**
 * Original "PYQ-style" practice problems — classic olympiad setups rewritten
 * from scratch with instant-feedback hints and full solutions.
 * Difficulty: 1 warm-up … 5 medal round.
 */

export const PROBLEMS: Problem[] = [
  // ---------------- MECHANICS ----------------
  {
    id: "p-mech-1",
    topicId: "mechanics",
    title: "The rooftop drop",
    difficulty: 1,
    source: "Olympiad warm-up · Kinematics",
    statement:
      "A stone is dropped from a roof and hits the ground after 3 s (g = 10 m/s², no air drag). How tall is the building?",
    options: ["30 m", "45 m", "90 m", "15 m"],
    answer: 1,
    hint: "Dropped means u = 0. Use s = ½gt².",
    solution:
      "s = ½gt² = ½ · 10 · 9 = 45 m. The speed at impact would be v = gt = 30 m/s, but only the height was asked.",
    tags: ["kinematics", "free fall"],
    sceneId: "projectile",
  },
  {
    id: "p-mech-2",
    topicId: "mechanics",
    title: "Two-block tug",
    difficulty: 2,
    source: "National round style · Newton's laws",
    statement:
      "A 4 kg block and a 2 kg block are tied by a light string on a frictionless table. You pull the 4 kg block with 12 N. What is the tension in the string?",
    options: ["2 N", "4 N", "6 N", "8 N"],
    answer: 1,
    hint: "Find the common acceleration of the pair first, then look at the 2 kg block alone.",
    solution:
      "Whole system: a = 12 N / 6 kg = 2 m/s². The only force accelerating the 2 kg block is the tension, so T = 2 kg × 2 m/s² = 4 N.",
    tags: ["newton", "tension", "systems"],
  },
  {
    id: "p-mech-3",
    topicId: "mechanics",
    title: "Loop-the-loop minimum",
    difficulty: 4,
    source: "Classic olympiad · Energy + circular motion",
    statement:
      "A bead slides without friction around a vertical circular loop of radius R. Released from rest, what minimum height h above the loop's bottom lets it complete the loop?",
    options: ["2R", "2.5R", "3R", "5R/4"],
    answer: 1,
    hint: "At the top, the minimum-speed condition is that gravity alone supplies the centripetal force.",
    solution:
      "At the top (height 2R): mg = mv²/R → v² = gR. Energy from release height h: mgh = mg(2R) + ½m(gR) → h = 2R + R/2 = 2.5R.",
    tags: ["energy", "circular motion"],
  },
  {
    id: "p-mech-4",
    topicId: "mechanics",
    title: "Rain and the runner",
    difficulty: 3,
    source: "Relative motion classic",
    statement:
      "Rain falls vertically at 12 m/s. You run horizontally at 5 m/s. At what angle from the vertical does the rain appear to hit you?",
    options: ["arctan(5/12)", "arctan(12/5)", "arcsin(5/13)", "both A and C"],
    answer: 3,
    hint: "In your frame, subtract your velocity from the rain's. Draw the velocity triangle.",
    solution:
      "Relative velocity: vertical 12 m/s, horizontal 5 m/s (rain appears to come toward you). The angle from vertical satisfies tanθ = 5/12; equivalently the resultant is 13 m/s and sinθ = 5/13. Both expressions describe the same angle.",
    tags: ["relative motion", "vectors"],
  },
  {
    id: "p-mech-5",
    topicId: "mechanics",
    title: "The lazy pulley",
    difficulty: 3,
    source: "Constraint classic",
    statement:
      "Mass A hangs from a movable pulley; the rope is fixed to the ceiling, goes under the pulley, and you pull the free end up. To raise A by 1 m, how far must you pull?",
    options: ["0.5 m", "1 m", "2 m", "4 m"],
    answer: 2,
    hint: "Two rope segments support the movable pulley. Track rope length.",
    solution:
      "The pulley is supported by two vertical rope segments. Raising the pulley by x shortens both segments by x, so the free end must lengthen by 2x. Pull 2 m to lift 1 m — you trade distance for a 2× force advantage.",
    tags: ["constraints", "pulleys"],
  },
  {
    id: "p-mech-6",
    topicId: "mechanics",
    title: "Banked turn, no friction",
    difficulty: 4,
    source: "Circular motion classic",
    statement:
      "A road of radius r is banked at angle θ for frictionless turning. The design speed is…",
    options: ["√(gr·tanθ)", "√(gr/tanθ)", "√(gr·sinθ)", "√(2gr)"],
    answer: 0,
    hint: "Normal force has no partner horizontally — its horizontal component is the centripetal force.",
    solution:
      "Vertical: N·cosθ = mg. Horizontal: N·sinθ = mv²/r. Divide: tanθ = v²/(gr) → v = √(gr·tanθ).",
    tags: ["circular motion", "banking"],
  },

  // ---------------- WAVES ----------------
  {
    id: "p-wav-1",
    topicId: "waves",
    title: "Beats in the lab",
    difficulty: 2,
    source: "Olympiad warm-up · Waves",
    statement:
      "Two tuning forks sound together producing 6 beats/s. One fork is 256 Hz. The other cannot be…",
    options: ["250 Hz", "262 Hz", "253 Hz", "both 250 and 262 are possible"],
    answer: 2,
    hint: "Beat frequency is |f₁ − f₂|.",
    solution:
      "|f − 256| = 6 gives f = 250 or 262 Hz. 253 Hz would give only 3 beats/s, so it cannot be the other fork.",
    tags: ["beats", "sound"],
    sceneId: "beats",
  },
  {
    id: "p-wav-2",
    topicId: "waves",
    title: "Fringe shuffle",
    difficulty: 3,
    source: "Young's experiment style",
    statement:
      "In a double-slit experiment the fringe width is 2 mm. If the slit separation is doubled and the screen moved to half the distance, the new fringe width is…",
    options: ["0.5 mm", "1 mm", "2 mm", "4 mm"],
    answer: 0,
    hint: "Δy = λD/d. Apply both changes to the formula.",
    solution:
      "Δy' = λ(D/2)/(2d) = Δy/4 = 0.5 mm. Doubling d and halving D both shrink the pattern, multiplying to a quarter.",
    tags: ["interference", "double slit"],
    sceneId: "doubleslit",
  },
  {
    id: "p-wav-3",
    topicId: "waves",
    title: "The singing pipe",
    difficulty: 3,
    source: "Standing waves classic",
    statement:
      "A pipe closed at one end has fundamental frequency 128 Hz. Which frequency will it NOT resonate at?",
    options: ["384 Hz", "640 Hz", "896 Hz", "512 Hz"],
    answer: 3,
    hint: "Closed pipes support only odd harmonics.",
    solution:
      "Closed-pipe resonances are odd multiples of the fundamental: 128, 384, 640, 896 Hz… 512 = 4×128 is an even harmonic, so the pipe stays silent at that frequency.",
    tags: ["standing waves", "sound"],
  },
  {
    id: "p-wav-4",
    topicId: "waves",
    title: "The disappearing lens",
    difficulty: 4,
    source: "Optics classic",
    statement:
      "A glass lens (n = 1.5) has focal length f in air. Immersed in a liquid of n = 1.5, its focal length becomes…",
    options: ["f/2", "2f", "infinite", "zero"],
    answer: 2,
    hint: "Refraction needs a contrast in refractive index.",
    solution:
      "The lens-maker's formula depends on (n_lens/n_medium − 1). With equal indices that factor is zero, so 1/f = 0: the lens no longer bends light at all. It optically vanishes — f → ∞.",
    tags: ["optics", "refraction"],
  },

  // ---------------- E&M ----------------
  {
    id: "p-em-1",
    topicId: "em",
    title: "Cube of resistors",
    difficulty: 4,
    source: "Circuit classic",
    statement:
      "Twelve identical resistors R form the edges of a cube. The equivalent resistance between two opposite corners (body diagonal) is…",
    options: ["5R/6", "7R/12", "3R/4", "R"],
    answer: 0,
    hint: "Use the cube's 3-fold symmetry about the body diagonal to group equal-potential nodes.",
    solution:
      "By symmetry, the 3 edges from the source corner each carry I/3, the 6 'middle' edges each carry I/6, and the 3 edges into the far corner each carry I/3. Total voltage drop: V = (I/3)R + (I/6)R + (I/3)R = (5/6)IR. So R_eq = 5R/6.",
    tags: ["circuits", "symmetry"],
  },
  {
    id: "p-em-2",
    topicId: "em",
    title: "Charged pendulum",
    difficulty: 3,
    source: "Fields classic",
    statement:
      "A small charged ball hangs in a uniform horizontal electric field, its string settling at 45° to the vertical. The electric force on it equals…",
    options: ["mg/2", "mg", "√2·mg", "2mg"],
    answer: 1,
    hint: "Three forces balance: tension, weight, electric force. Draw the triangle.",
    solution:
      "Equilibrium: tanθ = F_e/mg. At θ = 45°, tanθ = 1, so F_e = mg. The tension then equals √2·mg.",
    tags: ["fields", "equilibrium"],
  },
  {
    id: "p-em-3",
    topicId: "em",
    title: "The charging clock",
    difficulty: 3,
    source: "RC classic",
    statement:
      "A capacitor charges through a resistor toward 10 V. After one time constant it reads 6.3 V. After two time constants it reads about…",
    options: ["7.4 V", "8.6 V", "9.0 V", "10 V"],
    answer: 1,
    hint: "Each τ, the remaining gap to full shrinks by factor e ≈ 2.718.",
    solution:
      "V(t) = 10(1 − e^(−t/τ)). At t = 2τ: 1 − e⁻² ≈ 0.865 → about 8.6 V. Rule of thumb: 63%, 86%, 95%, 98%, 99.3% at 1–5τ.",
    tags: ["capacitors", "RC"],
    sceneId: "rc",
  },
  {
    id: "p-em-4",
    topicId: "em",
    title: "Spectrometer orbit",
    difficulty: 4,
    source: "Magnetism classic",
    statement:
      "A singly charged ion enters a magnetic field B at speed v and traces a semicircle of radius r. Doubling which quantity doubles the radius?",
    options: ["only v", "only B", "v or the ion's mass", "only the charge"],
    answer: 2,
    hint: "Balance the magnetic force with the centripetal requirement.",
    solution:
      "qvB = mv²/r → r = mv/(qB). Radius grows with mass or speed, and shrinks with charge or field. Doubling v or m each doubles r; doubling B halves it.",
    tags: ["magnetism", "circular motion"],
  },
  {
    id: "p-em-5",
    topicId: "em",
    title: "Falling loop",
    difficulty: 5,
    source: "Induction medal-round style",
    statement:
      "A square loop falls into a region of uniform horizontal B-field (loop's plane vertical). While it is only partly inside the field, the induced current makes the loop…",
    options: ["accelerate faster than g", "fall slower than g", "spin", "feel no force"],
    answer: 1,
    hint: "Lenz's law: the induced current opposes the change in flux. Then ask what force the field exerts on the bottom wire.",
    solution:
      "As more flux threads the loop, the induced current opposes the increase. The current in the horizontal edge inside the field experiences an upward magnetic force (ILB), partially supporting the loop's weight — so it falls slower than g (terminal speed is reached when ILB = mg).",
    tags: ["induction", "lenz"],
  },

  // ---------------- THERMO ----------------
  {
    id: "p-th-1",
    topicId: "thermo",
    title: "Bubble rising",
    difficulty: 3,
    source: "Gas laws classic",
    statement:
      "An air bubble rises from the cold bottom of a deep lake to the surface, tripling its volume. If temperature is constant, the pressure at the bottom was…",
    options: ["1.5 atm", "2 atm", "3 atm", "9 atm"],
    answer: 2,
    hint: "Isothermal: P₁V₁ = P₂V₂.",
    solution:
      "P_bottom · V = P_surface · 3V → P_bottom = 3 × 1 atm = 3 atm (absolute). About 2 atm of that is water pressure — roughly 20 m of depth.",
    tags: ["gas laws", "isothermal"],
  },
  {
    id: "p-th-2",
    topicId: "thermo",
    title: "Adiabatic squeeze",
    difficulty: 4,
    source: "First law classic",
    statement:
      "An ideal monatomic gas (γ = 5/3) is compressed adiabatically to 1/8 of its volume. Its temperature changes by a factor of…",
    options: ["2", "4", "8", "16"],
    answer: 1,
    hint: "Use TV^(γ−1) = const.",
    solution:
      "T₁V₁^(γ−1) = T₂V₂^(γ−1) → T₂/T₁ = (V₁/V₂)^(γ−1) = 8^(2/3) = 4. This is why diesel engines ignite fuel by compression alone.",
    tags: ["adiabatic", "first law"],
  },
  {
    id: "p-th-3",
    topicId: "thermo",
    title: "Fridge salesman",
    difficulty: 3,
    source: "Carnot style",
    statement:
      "A heat engine claims 40% efficiency running between 400 K and 300 K. As a physicist you…",
    options: ["invest immediately", "call the police — impossible", "ask for the working substance", "need more data"],
    answer: 1,
    hint: "Compare with the Carnot limit.",
    solution:
      "Carnot ceiling: 1 − 300/400 = 25%. A claimed 40% exceeds the theoretical maximum, violating the second law. No working substance can save it.",
    tags: ["carnot", "efficiency"],
  },

  // ---------------- MODERN ----------------
  {
    id: "p-mod-1",
    topicId: "modern",
    title: "Photoelectron budget",
    difficulty: 2,
    source: "Photoelectric classic",
    statement:
      "Light of photon energy 5 eV strikes a metal with work function 2 eV. The fastest photoelectrons carry…",
    options: ["2 eV", "2.5 eV", "3 eV", "7 eV"],
    answer: 2,
    hint: "K_max = hf − φ.",
    solution:
      "K_max = 5 − 2 = 3 eV. Doubling the light intensity would add more electrons at the same 3 eV; only higher frequency raises their energy.",
    tags: ["photoelectric", "quanta"],
  },
  {
    id: "p-mod-2",
    topicId: "modern",
    title: "Hydrogen's favorite jump",
    difficulty: 3,
    source: "Bohr model classic",
    statement:
      "Which transition in hydrogen emits the highest-frequency photon?",
    options: ["n=3 → 2", "n=2 → 1", "n=4 → 3", "n=∞ → 2"],
    answer: 1,
    hint: "Photon energy equals the level gap. The gaps shrink rapidly as n grows; the ground-state gap is huge.",
    solution:
      "E₂→₁ = 13.6(1 − 1/4) = 10.2 eV. The next biggest here, n=∞→2, gives only 3.4 eV, and 3→2 gives 1.89 eV. Any jump ending at n=1 (Lyman) beats visible Balmer jumps.",
    tags: ["bohr", "spectra"],
  },
  {
    id: "p-mod-3",
    topicId: "modern",
    title: "Carbon clock",
    difficulty: 3,
    source: "Half-life classic",
    statement:
      "A wooden artifact has 1/8 the ¹⁴C activity of living wood (T½ = 5730 y). It is about…",
    options: ["5,730 years old", "11,460 years old", "17,190 years old", "45,840 years old"],
    answer: 2,
    hint: "How many halvings give 1/8?",
    solution:
      "1/8 = (½)³, so three half-lives passed: 3 × 5730 ≈ 17,190 years.",
    tags: ["decay", "half-life"],
  },

  // ---------------- RELATIVITY / ASTRO ----------------
  {
    id: "p-rel-1",
    topicId: "relativity",
    title: "Muon's commute",
    difficulty: 4,
    source: "Time dilation classic",
    statement:
      "A muon (proper lifetime 2.2 μs) travels at 0.99c (γ ≈ 7). In the lab it survives long enough to cover about…",
    options: ["0.66 km", "4.6 km", "0.92 km", "46 km"],
    answer: 1,
    hint: "In the lab frame its lifetime is dilated by γ, then distance = v·t.",
    solution:
      "Lab lifetime = 7 × 2.2 μs ≈ 15.4 μs. Distance ≈ 0.99 × 3×10⁸ × 15.4×10⁻⁶ ≈ 4.6 km. Without dilation it would manage only ~0.65 km — yet we detect them at sea level. Relativity, confirmed daily.",
    tags: ["time dilation", "cosmic rays"],
  },
  {
    id: "p-rel-2",
    topicId: "relativity",
    title: "Star color thermometer",
    difficulty: 2,
    source: "Astro warm-up",
    statement:
      "Star X's blackbody spectrum peaks at half the wavelength of star Y's. Star X's surface temperature is…",
    options: ["half of Y's", "equal to Y's", "twice Y's", "four times Y's"],
    answer: 2,
    hint: "Wien: λ_max · T = constant.",
    solution:
      "λ_max ∝ 1/T, so half the wavelength means double the temperature. (Its power per area would then be 16× Y's by Stefan–Boltzmann.)",
    tags: ["blackbody", "stars"],
  },
  {
    id: "p-rel-3",
    topicId: "relativity",
    title: "Runaway galaxy",
    difficulty: 3,
    source: "Hubble classic",
    statement:
      "A galaxy 100 Mpc away recedes at 7000 km/s. Hubble's constant implied, and the universe's rough age (1/H₀), are…",
    options: ["70 km/s/Mpc, ~14 Gyr", "7 km/s/Mpc, ~140 Gyr", "700 km/s/Mpc, ~1.4 Gyr", "0.7 km/s/Mpc, ~1400 Gyr"],
    answer: 0,
    hint: "H₀ = v/d, and 1 Mpc ≈ 3.09×10¹⁹ km.",
    solution:
      "H₀ = 7000/100 = 70 km/s/Mpc. Converting to s⁻¹: 70/(3.09×10¹⁹) ≈ 2.3×10⁻¹⁸ s⁻¹, whose inverse ≈ 4.4×10¹⁷ s ≈ 14 billion years — the Hubble time.",
    tags: ["cosmology", "hubble"],
  },
];

export const getProblem = (id: string) => PROBLEMS.find((p) => p.id === id);
export const problemsForTopic = (topicId: string) =>
  PROBLEMS.filter((p) => p.topicId === topicId);
