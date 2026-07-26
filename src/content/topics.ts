import type { Topic } from "./types";

/**
 * Olympiad theory, rewritten as 2–4 minute micro-lessons.
 * Design rules (ADHD-first):
 *  - one idea per card, ≤4 sentences
 *  - hook first ("why this matters"), formula in a box, brain-trap callouts
 *  - instant-feedback check questions at the end of every lesson
 */

export const TOPICS: Topic[] = [
  {
    id: "mechanics",
    title: "Mechanics",
    emoji: "🚀",
    color: "from-sky-500 to-blue-600",
    accent: "#38bdf8",
    blurb: "Motion, forces, energy — the 40% of every olympiad paper.",
    lessons: [
      {
        id: "mech-kinematics",
        topicId: "mechanics",
        title: "Kinematics in 3 Moves",
        minutes: 3,
        hook: "Everything that moves obeys three equations. Learn them once, reuse them forever.",
        sceneId: "projectile",
        cards: [
          {
            heading: "The big three",
            body: "Constant acceleration means velocity grows in a straight line and position grows as a curve. Every kinematics problem is just picking the right one of these three.",
            formula: "v = u + at · s = ut + ½at² · v² = u² + 2as",
          },
          {
            heading: "Split vectors, never fight them",
            body: "Projectiles look scary until you split them: x moves at constant speed, y accelerates at g. Solve two easy 1-D problems instead of one hard 2-D one.",
            tip: "Time of flight is set by vertical motion alone. Horizontal motion just tags along.",
          },
          {
            heading: "Read graphs like a comic strip",
            body: "Slope of x–t is velocity. Slope of v–t is acceleration. Area under v–t is displacement. If you can see the graph, you can solve the problem without algebra.",
          },
        ],
        pitfalls: [
          "Mixing up signs: pick one positive direction first and never switch.",
          "Using v² = u² + 2as with v = 0 when the object is not at its highest point.",
        ],
        checks: [
          {
            q: "A ball is thrown up at 20 m/s (g = 10). Time to the top?",
            options: ["1 s", "2 s", "4 s", "20 s"],
            answer: 1,
            why: "v = u − gt → 0 = 20 − 10t → t = 2 s.",
          },
          {
            q: "Two stones are dropped 1 s apart. The gap between them…",
            options: ["stays fixed", "shrinks", "grows", "grows then shrinks"],
            answer: 2,
            why: "The older stone is always faster, so the gap grows linearly.",
          },
        ],
      },
      {
        id: "mech-newton",
        topicId: "mechanics",
        title: "Newton's Laws Without Tears",
        minutes: 3,
        hook: "Olympiad mechanics is 90% drawing one picture correctly: the free-body diagram.",
        cards: [
          {
            heading: "F = ma is a vector equation",
            body: "It really means one equation per axis. Draw the body alone, draw every force as an arrow FROM the body, then sum each axis separately.",
            formula: "ΣFₓ = maₓ , ΣF_y = ma_y",
          },
          {
            heading: "The constraint saves you",
            body: "Ropes keep lengths fixed: if one mass goes down x, the other goes up x (or 2x over a pulley). Turn geometry into a relation between accelerations — that's your extra equation.",
            tip: "Count unknowns, count equations. Missing one? You forgot the constraint.",
          },
          {
            heading: "Friction is shy",
            body: "Static friction only pushes as hard as it must, up to μN. It matches the applied force until the limit, then kinetic friction takes over at μₖN.",
            formula: "f ≤ μₛN , f_k = μ_k N",
          },
        ],
        pitfalls: [
          "Inventing forces (there is no 'force of motion' — momentum is not a force).",
          "Using μN before checking whether the object actually slips.",
        ],
        checks: [
          {
            q: "A 2 kg block is pushed with 6 N on a frictionless table. Acceleration?",
            options: ["2 m/s²", "3 m/s²", "6 m/s²", "12 m/s²"],
            answer: 1,
            why: "a = F/m = 6/2 = 3 m/s².",
          },
          {
            q: "In an elevator accelerating up, your apparent weight…",
            options: ["drops", "is unchanged", "rises", "becomes zero"],
            answer: 2,
            why: "N − mg = ma → N = m(g+a) — the floor pushes harder.",
          },
        ],
      },
      {
        id: "mech-energy",
        topicId: "mechanics",
        title: "Energy: The Cheat Code",
        minutes: 3,
        hook: "When forces get messy, energy doesn't care about the path. That's why it wins olympiad problems.",
        cards: [
          {
            heading: "Work–energy theorem",
            body: "Net work done on an object equals its change in kinetic energy. No time, no acceleration, just start and end speeds.",
            formula: "W_net = ΔK = ½mv² − ½mu²",
          },
          {
            heading: "Conservation with bookkeeping",
            body: "If only gravity/springs act, mechanical energy is conserved. If friction acts, it isn't lost — it's converted: K + U − f·d = const.",
            formula: "K + U_g + U_s = const (no friction)",
            tip: "Springs store U = ½kx². Gravity stores U = mgh. Write both, then relax.",
          },
          {
            heading: "Power is energy's speed",
            body: "Power = work per second = F·v. Engines, falling objects, cyclists — anytime a problem says 'rate', think power.",
            formula: "P = W/t = F·v",
          },
        ],
        pitfalls: [
          "Forgetting that tension in an ideal rope does zero net work on a two-body system.",
          "Using mgh with h measured from the wrong reference — only Δh matters.",
        ],
        checks: [
          {
            q: "A 1 kg ball falls 5 m from rest (g = 10). Impact speed?",
            options: ["5 m/s", "10 m/s", "√50 m/s", "50 m/s"],
            answer: 1,
            why: "½v² = gh = 50 → v = 10 m/s.",
          },
          {
            q: "Doubling a car's speed multiplies its braking distance by…",
            options: ["2", "3", "4", "8"],
            answer: 2,
            why: "K ∝ v², so friction must do 4× the work → 4× the distance.",
          },
        ],
      },
      {
        id: "mech-momentum",
        topicId: "mechanics",
        title: "Momentum & Collisions",
        minutes: 3,
        hook: "Explosions, recoil, crashes — momentum is conserved even when energy isn't.",
        sceneId: "collision",
        cards: [
          {
            heading: "The conservation law",
            body: "No external force? Total momentum never changes. Internal forces (explosions, collisions) just shuffle it between objects.",
            formula: "Σ mᵢvᵢ = const",
          },
          {
            heading: "Elastic vs inelastic",
            body: "Elastic: momentum AND kinetic energy conserved (billiard balls). Perfectly inelastic: they stick, momentum conserved but K is not — the missing K became heat/deformation.",
            tip: "Sticky collision? Use momentum only. Bouncy? Use both.",
          },
          {
            heading: "Impulse = the punch",
            body: "Impulse J = F·Δt = Δp. Same momentum change, longer time, smaller force — that's why airbags and bent knees work.",
            formula: "J = ∫F dt = Δp",
          },
        ],
        pitfalls: [
          "Conserving kinetic energy in an inelastic collision (classic lost mark).",
          "Forgetting momentum is a vector — signs matter in 1-D.",
        ],
        checks: [
          {
            q: "A 2 kg cart at 3 m/s hits a stuck 1 kg cart. Final speed?",
            options: ["1 m/s", "2 m/s", "3 m/s", "6 m/s"],
            answer: 1,
            why: "p = 6 = 3v → v = 2 m/s.",
          },
          {
            q: "A gun recoils because…",
            options: ["energy is conserved", "momentum is conserved", "friction", "gravity"],
            answer: 1,
            why: "Bullet forward, gun backward: total p stays zero.",
          },
        ],
      },
      {
        id: "mech-rotation",
        topicId: "mechanics",
        title: "Rotation: Linear's Twin",
        minutes: 4,
        hook: "Every linear formula has a rotating twin. Learn the dictionary, get rotation free.",
        cards: [
          {
            heading: "The dictionary",
            body: "x→θ, v→ω, a→α, m→I, F→τ, p→L. Every equation you know works in rotation if you swap the words.",
            formula: "τ = Iα · L = Iω · K_rot = ½Iω²",
          },
          {
            heading: "Torque is a door handle",
            body: "τ = rF·sinθ — push far from the hinge, perpendicular, and it turns easily. The line of action through the pivot gives zero torque.",
            tip: "Static equilibrium = ΣF = 0 AND Στ = 0. Pick the pivot at an unknown force to erase it.",
          },
          {
            heading: "Rolling without slipping",
            body: "The contact point is instantaneously at rest: v = ωR. A rolling object splits energy between translation and spin, so it accelerates slower down a ramp than a sliding one.",
            formula: "v = ωR · K = ½mv² + ½Iω²",
          },
        ],
        pitfalls: [
          "Using I = mR² for everything — a solid sphere is ⅖mR², a rod about its end is ⅓mL².",
          "Forgetting the friction force that makes rolling objects roll.",
        ],
        checks: [
          {
            q: "A hoop and a solid sphere roll down the same ramp. Who wins?",
            options: ["the hoop", "the sphere", "tie", "depends on mass"],
            answer: 1,
            why: "Sphere's I = ⅖mR² hoards less energy in spin → faster.",
          },
          {
            q: "A spinning skater pulls her arms in. Her spin rate…",
            options: ["drops", "rises", "is unchanged", "goes to zero"],
            answer: 1,
            why: "L = Iω conserved; I drops, so ω rises.",
          },
        ],
      },
      {
        id: "mech-gravitation",
        topicId: "mechanics",
        title: "Gravity & Orbits",
        minutes: 3,
        hook: "Satellites are just objects falling forever and missing the ground.",
        sceneId: "kepler",
        cards: [
          {
            heading: "Inverse square, always",
            body: "Gravity weakens as 1/r². Double the distance, quarter the pull. It's the same law for apples and galaxies.",
            formula: "F = GMm/r² · g = GM/r²",
          },
          {
            heading: "Circular orbit = falling sideways",
            body: "Set gravity as the centripetal force and everything follows: speed, period, energy. Higher orbit → slower speed → longer period.",
            formula: "v = √(GM/r) · T² ∝ r³",
            tip: "Kepler III: T²/r³ is the same for every planet of a star. Memorize the ratio form.",
          },
          {
            heading: "Escape speed",
            body: "Give an object enough K to reach infinity with zero left over: ½mv² = GMm/r. It's √2 times circular orbital speed at that radius.",
            formula: "v_esc = √(2GM/r)",
          },
        ],
        pitfalls: [
          "Thinking astronauts float because there's no gravity up there (g is still ~90%).",
          "Using g = 9.8 at altitude without correcting for r.",
        ],
        checks: [
          {
            q: "Move a satellite to 4× the orbital radius. Its period scales by…",
            options: ["4", "8", "16", "2"],
            answer: 1,
            why: "T ∝ r^(3/2) → 4^(3/2) = 8.",
          },
          {
            q: "Escape speed from a planet does NOT depend on…",
            options: ["planet mass", "planet radius", "object mass", "G"],
            answer: 2,
            why: "m cancels: v_esc = √(2GM/R).",
          },
        ],
      },
    ],
  },
  {
    id: "waves",
    title: "Waves & Optics",
    emoji: "🌊",
    color: "from-teal-400 to-emerald-600",
    accent: "#2dd4bf",
    blurb: "Sound, light, interference — the prettiest (and sneakiest) section.",
    lessons: [
      {
        id: "wav-basics",
        topicId: "waves",
        title: "The Wave Equation, Instantly",
        minutes: 2,
        hook: "One equation describes every wave you'll ever meet. It's shorter than a tweet.",
        sceneId: "shm",
        cards: [
          {
            heading: "v = fλ",
            body: "Speed = how many crests pass per second × crest spacing. Frequency is set by the source; speed is set by the medium; wavelength adjusts.",
            formula: "v = fλ · T = 1/f",
          },
          {
            heading: "Reading y(x,t)",
            body: "y = A sin(kx − ωt) travels right. k = 2π/λ tells you spatial squeeze; ω = 2πf tells you time speed. The sign in the middle sets direction.",
            tip: "kx − ωt → moves +x. kx + ωt → moves −x.",
          },
        ],
        pitfalls: ["Swapping period and frequency.", "Changing frequency and expecting speed to change in the same medium."],
        checks: [
          {
            q: "f = 50 Hz, λ = 2 m. Wave speed?",
            options: ["25 m/s", "52 m/s", "100 m/s", "200 m/s"],
            answer: 2,
            why: "v = fλ = 100 m/s.",
          },
          {
            q: "Light enters glass. What stays fixed?",
            options: ["speed", "wavelength", "frequency", "all change"],
            answer: 2,
            why: "The source sets f; v and λ shrink together.",
          },
        ],
      },
      {
        id: "wav-superposition",
        topicId: "waves",
        title: "Superposition & Beats",
        minutes: 3,
        hook: "Waves ignore each other and add up. That one fact explains beats, noise cancellation, and chords.",
        sceneId: "beats",
        cards: [
          {
            heading: "Just add the heights",
            body: "Two waves in the same place: add their displacements point by point. In phase → louder (constructive). Opposite phase → silence (destructive).",
            formula: "y = y₁ + y₂",
          },
          {
            heading: "Beats",
            body: "Two close frequencies fight: loud-soft-loud at a rate equal to their difference. Tuning a guitar? You're listening to |f₁ − f₂| → 0.",
            formula: "f_beat = |f₁ − f₂|",
            tip: "Beats are an amplitude wobble, not a new pitch.",
          },
          {
            heading: "Standing waves",
            body: "A wave and its reflection lock into a pattern: nodes never move, antinodes swing maximally. Strings and pipes only sing at wavelengths that fit: L = nλ/2.",
          },
        ],
        pitfalls: ["Thinking destructive interference destroys energy — it just relocates it.", "Forgetting that pipe ends are antinodes (open) or nodes (closed)."],
        checks: [
          {
            q: "440 Hz and 444 Hz sound together. Beats per second?",
            options: ["2", "4", "442", "884"],
            answer: 1,
            why: "f_beat = |444 − 440| = 4.",
          },
          {
            q: "A string fixed at both ends of length L has fundamental wavelength…",
            options: ["L", "2L", "L/2", "4L"],
            answer: 1,
            why: "Half a wave fits: L = λ/2 → λ = 2L.",
          },
        ],
      },
      {
        id: "wav-interference",
        topicId: "waves",
        title: "Double Slit & Diffraction",
        minutes: 4,
        hook: "Young's experiment: two slits, one screen, and the proof that light is a wave.",
        sceneId: "doubleslit",
        cards: [
          {
            heading: "Path difference decides",
            body: "Bright fringe where waves arrive in step: path difference = mλ. Dark where they arrive opposed: (m+½)λ. Count wavelengths, not centimeters.",
            formula: "d·sinθ = mλ (bright)",
          },
          {
            heading: "Fringe spacing",
            body: "On a far screen, bright bands are evenly spaced. Bigger λ or screen distance → wider spacing; bigger slit gap → tighter spacing.",
            formula: "Δy = λD/d",
            tip: "This formula is worth memorizing cold — it shows up disguised in many olympiad problems.",
          },
          {
            heading: "Single-slit diffraction",
            body: "Even one slit spreads light: a fat central bright band with thin side bands. Narrower slit → wider spread. Diffraction is why you can't focus light to an infinitely small point.",
            formula: "a·sinθ = mλ (dark, single slit)",
          },
        ],
        pitfalls: [
          "Mixing up the double-slit bright condition with the single-slit dark condition — they look alike!",
          "Forgetting to convert nm and mm to meters.",
        ],
        checks: [
          {
            q: "Double slit: λ↑ while d stays fixed. Fringe spacing…",
            options: ["shrinks", "grows", "unchanged", "vanishes"],
            answer: 1,
            why: "Δy = λD/d grows with λ.",
          },
          {
            q: "Central diffraction maximum widens when the slit is…",
            options: ["widened", "narrowed", "moved", "lit brighter"],
            answer: 1,
            why: "sinθ = λ/a — smaller a, bigger spread.",
          },
        ],
      },
      {
        id: "wav-optics",
        topicId: "waves",
        title: "Lenses & Mirrors Fast",
        minutes: 3,
        hook: "Geometric optics is two equations and one sign convention. Master the signs and it's free marks.",
        cards: [
          {
            heading: "The thin-lens equation",
            body: "One equation covers lenses and mirrors. Object distance u, image distance v, focal length f — get the signs right and the math is trivial.",
            formula: "1/f = 1/v − 1/u  (lenses) · 1/f = 1/v + 1/u (mirrors, real-positive convention)",
          },
          {
            heading: "Magnification",
            body: "M = v/u (with the matching sign convention). |M| > 1 means bigger; negative means inverted. Ray diagrams check your algebra in 10 seconds.",
            tip: "Two rays are enough: one through the center (undeviated), one parallel then through the focus.",
          },
          {
            heading: "Refraction & Snell",
            body: "Light bends toward the normal entering a denser medium. Total internal reflection kicks in past the critical angle — fiber optics' whole business model.",
            formula: "n₁sinθ₁ = n₂sinθ₂ · sinθc = n₂/n₁",
          },
        ],
        pitfalls: ["Sign conventions differ between textbooks — pick ONE and stick to it for the whole paper.", "Drawing rays without a ruler and 'seeing' the wrong image."],
        checks: [
          {
            q: "Object at 2f from a converging lens. The image is at…",
            options: ["f", "2f", "infinity", "the lens"],
            answer: 1,
            why: "Symmetric case: image at 2f, same size, inverted.",
          },
          {
            q: "Total internal reflection needs light going…",
            options: ["dense → rare", "rare → dense", "any direction", "in vacuum"],
            answer: 0,
            why: "Only bending away from the normal (n₁ > n₂) can hit 90°.",
          },
        ],
      },
    ],
  },
  {
    id: "em",
    title: "Electricity & Magnetism",
    emoji: "⚡",
    color: "from-amber-400 to-orange-600",
    accent: "#fbbf24",
    blurb: "Fields, circuits, induction — the highest-scoring section if you trust the math.",
    lessons: [
      {
        id: "em-fields",
        topicId: "em",
        title: "Fields & Coulomb",
        minutes: 3,
        hook: "Charges don't touch — they shout through fields. Field thinking is the upgrade from mechanics.",
        cards: [
          {
            heading: "Coulomb's law",
            body: "Electric force is gravity's loud cousin: same 1/r² shape, way stronger, and it can repel. Like charges push apart, unlike pull together.",
            formula: "F = kq₁q₂/r² , k = 1/(4πε₀)",
          },
          {
            heading: "Field = force per charge",
            body: "E is the force a +1 C test charge would feel. Point charge field falls as 1/r². Draw field lines: they leave +, enter −, and never cross.",
            formula: "E = F/q = kQ/r²",
            tip: "Superposition: fields are vectors — add them with components, like forces.",
          },
          {
            heading: "Gauss's law is a counting trick",
            body: "Total field 'flow' through a closed surface depends only on the charge inside. For symmetric charges (sphere, plane, wire) it replaces painful integration with one line.",
            formula: "∮ E·dA = Q_enc/ε₀",
          },
        ],
        pitfalls: ["Forgetting the field inside a conductor/shell is zero.", "Adding field magnitudes instead of vectors when charges aren't collinear."],
        checks: [
          {
            q: "Double both charges AND the distance. The force…",
            options: ["halves", "doubles", "unchanged", "quadruples"],
            answer: 2,
            why: "4× from charges, ÷4 from r² — they cancel.",
          },
          {
            q: "Inside a charged metal sphere, E is…",
            options: ["huge", "zero", "kQ/R²", "infinite"],
            answer: 1,
            why: "Charges live on the surface; interior field is zero.",
          },
        ],
      },
      {
        id: "em-circuits",
        topicId: "em",
        title: "Circuits: V, I, R",
        minutes: 3,
        hook: "Circuits are plumbing with bookkeeping. Two rules solve 95% of olympiad circuits.",
        sceneId: "rc",
        cards: [
          {
            heading: "Ohm & power",
            body: "V = IR says voltage is the push, current the flow, resistance the squeeze. Power is the rate energy cooks into heat.",
            formula: "V = IR · P = IV = I²R = V²/R",
          },
          {
            heading: "Kirchhoff's two rules",
            body: "Junction rule: current in = current out (charge is not stored). Loop rule: voltages around any closed loop sum to zero (energy is conserved). Write them down and solve — it's just linear algebra.",
            tip: "Guess current directions freely; a negative answer just means you guessed backwards.",
          },
          {
            heading: "Series vs parallel",
            body: "Series shares current, splits voltage: R adds. Parallel shares voltage, splits current: 1/R adds. Two equal resistors in parallel → half the resistance.",
            formula: "R_s = ΣR · 1/R_p = Σ(1/R)",
          },
        ],
        pitfalls: ["Using P = V²/R with the battery voltage instead of the voltage across THAT resistor.", "Treating a voltmeter as part of the circuit (ideal voltmeter = infinite R)."],
        checks: [
          {
            q: "Two 6 Ω resistors in parallel. Equivalent R?",
            options: ["12 Ω", "6 Ω", "3 Ω", "1.5 Ω"],
            answer: 2,
            why: "Equal pair in parallel → half: 3 Ω.",
          },
          {
            q: "Double the voltage across a fixed resistor. Its power…",
            options: ["doubles", "quadruples", "halves", "unchanged"],
            answer: 1,
            why: "P = V²/R → 2² = 4×.",
          },
        ],
      },
      {
        id: "em-capacitors",
        topicId: "em",
        title: "Capacitors & RC Time",
        minutes: 3,
        hook: "Capacitors are buckets for charge. The 'RC time constant' tells you how fast they fill.",
        sceneId: "rc",
        cards: [
          {
            heading: "Q = CV",
            body: "Capacitance is bucket size: charge stored per volt. Parallel plates: bigger area or smaller gap → bigger C. Energy sits in the field between plates.",
            formula: "C = ε₀A/d · U = ½CV² = Q²/(2C)",
          },
          {
            heading: "Charging takes time",
            body: "Through a resistor, a capacitor fills exponentially. After one τ = RC it's 63% full; after 5τ, basically full. Same clock for discharging.",
            formula: "V(t) = V₀(1 − e^(−t/RC))",
            tip: "τ = RC is the stopwatch of every capacitor problem.",
          },
          {
            heading: "Series/parallel flip",
            body: "Capacitors combine opposite to resistors: parallel adds C (bigger bucket), series reduces it (1/C adds).",
          },
        ],
        pitfalls: ["Using the resistor formulas for capacitor combinations.", "Forgetting the capacitor acts like an open circuit in DC steady state."],
        checks: [
          {
            q: "R = 2 kΩ, C = 3 μF. Time constant?",
            options: ["6 s", "6 ms", "0.6 ms", "60 ms"],
            answer: 1,
            why: "τ = RC = 2000 × 3×10⁻⁶ = 6×10⁻³ s.",
          },
          {
            q: "In steady DC, an ideal capacitor passes…",
            options: ["full current", "zero current", "half current", "AC only"],
            answer: 1,
            why: "Fully charged → open circuit.",
          },
        ],
      },
      {
        id: "em-magnetism",
        topicId: "em",
        title: "Magnetism & Induction",
        minutes: 4,
        hook: "Moving charges make magnets; changing magnets make electricity. That's every generator on Earth.",
        cards: [
          {
            heading: "The magnetic force",
            body: "A moving charge in a B field feels F = qv×B — perpendicular to both v and B, so it bends paths into circles but never changes speed. Right-hand rule picks the bend direction.",
            formula: "F = qv × B · r = mv/(qB)",
          },
          {
            heading: "Wires feel it too",
            body: "Current is moving charge, so a wire in a field feels F = IL×B. This is how motors push. Parallel currents attract; antiparallel repel.",
            tip: "Motor = force on current. Generator = the reverse. Don't mix them up.",
          },
          {
            heading: "Faraday & Lenz",
            body: "Changing magnetic flux induces an EMF: ε = −dΦ/dt. The minus sign is Lenz's law — induced current fights the change that made it. That's energy conservation in disguise.",
            formula: "Φ = B·A · ε = −dΦ/dt",
          },
        ],
        pitfalls: ["Applying the left-hand rule where the right-hand rule belongs.", "Thinking a static field induces current — only CHANGE does."],
        checks: [
          {
            q: "A charge moves parallel to B. Magnetic force on it?",
            options: ["max", "zero", "qvB/2", "depends on sign"],
            answer: 1,
            why: "v×B = 0 when parallel.",
          },
          {
            q: "A magnet falls toward a coil. The induced current…",
            options: ["attracts it", "repels it", "does nothing", "reverses randomly"],
            answer: 1,
            why: "Lenz: the coil fights the approaching flux — it repels.",
          },
        ],
      },
    ],
  },
  {
    id: "thermo",
    title: "Thermodynamics",
    emoji: "🔥",
    color: "from-rose-500 to-red-600",
    accent: "#fb7185",
    blurb: "Heat, engines, entropy — small section, guaranteed marks.",
    lessons: [
      {
        id: "th-kinetic",
        topicId: "thermo",
        title: "Gas Laws & Kinetic Theory",
        minutes: 3,
        hook: "Temperature is just the average jiggling speed of molecules. That's the whole secret.",
        cards: [
          {
            heading: "The ideal gas law",
            body: "One equation links pressure, volume, and temperature. Hold one fixed and you get Boyle (PV), Charles (V/T), or Gay-Lussac (P/T).",
            formula: "PV = nRT = NkT",
          },
          {
            heading: "Kinetic meaning",
            body: "Pressure is molecules slamming the walls. Average kinetic energy scales with absolute temperature only — heavier molecules move slower at the same T.",
            formula: "½m⟨v²⟩ = (3/2)kT",
            tip: "Always convert to kelvin. Celsius here is a trap that eats marks.",
          },
        ],
        pitfalls: ["Using °C in gas-law ratios.", "Forgetting n (moles) changes if gas escapes."],
        checks: [
          {
            q: "Halve volume at constant T. Pressure…",
            options: ["halves", "doubles", "unchanged", "quadruples"],
            answer: 1,
            why: "PV = const → P doubles.",
          },
          {
            q: "Double absolute temperature. Average molecular KE…",
            options: ["doubles", "quadruples", "unchanged", "halves"],
            answer: 0,
            why: "KE ∝ T directly.",
          },
        ],
      },
      {
        id: "th-firstlaw",
        topicId: "thermo",
        title: "First Law & Processes",
        minutes: 3,
        hook: "Energy accounting for gases: heat in, work out, and what's left raises the temperature.",
        cards: [
          {
            heading: "ΔU = Q − W",
            body: "Add heat Q, the gas does work W by expanding, and internal energy changes by the difference. It's a bank statement for energy.",
            formula: "ΔU = Q − W · W = ∫P dV",
          },
          {
            heading: "Four named processes",
            body: "Isochoric (fixed V): W = 0. Isobaric (fixed P): W = PΔV. Isothermal (fixed T): ΔU = 0. Adiabatic (no heat): Q = 0. Name the process, kill a variable.",
            tip: "PV-diagram area under the curve = work done. Bigger loop, more work.",
          },
          {
            heading: "Heat capacities",
            body: "Gases store energy differently at fixed V vs fixed P: Cₚ = Cᵥ + R. The ratio γ = Cₚ/Cᵥ drives adiabatic math: PV^γ = const.",
            formula: "PV^γ = const (adiabatic)",
          },
        ],
        pitfalls: ["Sign errors on W — define who does work on whom and stick to it.", "Treating adiabatic as isothermal."],
        checks: [
          {
            q: "Adiabatic expansion: Q = 0, gas does work. Temperature…",
            options: ["rises", "falls", "fixed", "doubles"],
            answer: 1,
            why: "ΔU = −W < 0 → cools.",
          },
          {
            q: "Isothermal process on an ideal gas: ΔU = ?",
            options: ["Q", "W", "0", "PV"],
            answer: 2,
            why: "U depends only on T; T fixed → ΔU = 0.",
          },
        ],
      },
      {
        id: "th-engines",
        topicId: "thermo",
        title: "Engines & Carnot",
        minutes: 3,
        hook: "No engine beats Carnot. Knowing the ceiling lets you score every efficiency question.",
        cards: [
          {
            heading: "Efficiency",
            body: "An engine takes heat from a hot reservoir, dumps some to a cold one, and keeps the difference as work. Efficiency is the fraction kept.",
            formula: "η = W/Q_H = 1 − Q_C/Q_H",
          },
          {
            heading: "The Carnot ceiling",
            body: "The best possible engine between two temperatures is reversible, and its efficiency depends only on the temperatures (in kelvin). Real engines always do worse.",
            formula: "η_C = 1 − T_C/T_H",
            tip: "If a claimed efficiency beats Carnot, the problem is asking you to say 'impossible'.",
          },
          {
            heading: "Entropy's one-way street",
            body: "Total entropy never decreases. Heat flows hot→cold spontaneously; reversing it costs work (that's your fridge). Entropy is the arrow of time.",
            formula: "ΔS = Q/T (reversible)",
          },
        ],
        pitfalls: ["Plugging Celsius into the Carnot formula.", "Forgetting refrigerators have a COP, not an efficiency."],
        checks: [
          {
            q: "Engine between 600 K and 300 K. Max efficiency?",
            options: ["25%", "50%", "75%", "100%"],
            answer: 1,
            why: "η = 1 − 300/600 = 50%.",
          },
          {
            q: "An inventor claims 80% efficiency between 500 K and 300 K. You say…",
            options: ["plausible", "impossible", "needs more data", "only at night"],
            answer: 1,
            why: "Carnot max is 40% — claim violates the second law.",
          },
        ],
      },
    ],
  },
  {
    id: "modern",
    title: "Modern Physics",
    emoji: "⚛️",
    color: "from-violet-500 to-purple-700",
    accent: "#a78bfa",
    blurb: "Quanta, atoms, nuclei — high reward per minute studied.",
    lessons: [
      {
        id: "mod-photoelectric",
        topicId: "modern",
        title: "Photons & the Photoelectric Effect",
        minutes: 3,
        hook: "Light comes in packets. Einstein's one-equation explanation won him the Nobel.",
        cards: [
          {
            heading: "E = hf",
            body: "Each photon carries energy proportional to frequency — color, not brightness. Brighter light = more photons, not fatter ones.",
            formula: "E = hf = hc/λ",
          },
          {
            heading: "The photoelectric equation",
            body: "A photon kicks an electron out of metal; the electron keeps the leftover energy after paying the work function φ. Below the threshold frequency, no electrons escape — no matter how bright.",
            formula: "K_max = hf − φ",
            tip: "Frequency decides IF electrons leave; intensity decides HOW MANY.",
          },
        ],
        pitfalls: ["Thinking brighter light ejects faster electrons (it doesn't).", "Mixing up eV and joules: 1 eV = 1.6×10⁻¹⁹ J."],
        checks: [
          {
            q: "Below the threshold frequency, electrons escape if you…",
            options: ["add intensity", "wait longer", "nothing — they don't", "heat the metal slightly"],
            answer: 2,
            why: "No single photon has enough energy; intensity can't fix that.",
          },
          {
            q: "Photon energy doubles when…",
            options: ["intensity doubles", "frequency doubles", "wavelength doubles", "speed doubles"],
            answer: 1,
            why: "E = hf — linear in f.",
          },
        ],
      },
      {
        id: "mod-atoms",
        topicId: "modern",
        title: "Atoms & Spectra",
        minutes: 3,
        hook: "Atoms only accept exact energy installments. Spectral lines are the receipt.",
        cards: [
          {
            heading: "Quantized orbits",
            body: "Electrons live on fixed energy levels. They absorb or emit a photon only when jumping between levels — the photon's energy equals the gap exactly.",
            formula: "hf = E_n − E_m",
          },
          {
            heading: "Hydrogen's ladder",
            body: "Hydrogen levels follow Eₙ = −13.6/n² eV. Jumps to n=1 give UV (Lyman), to n=2 visible (Balmer). Count the possible jumps: from level n, there are n(n−1)/2 lines.",
            formula: "Eₙ = −13.6 eV / n²",
            tip: "Ionization = jump to n=∞. From ground state that costs 13.6 eV.",
          },
        ],
        pitfalls: ["Emitting a photon for an upward jump (upward ABSORBS).", "Using n instead of n² in the energy formula."],
        checks: [
          {
            q: "Energy of the n = 2 level in hydrogen?",
            options: ["−13.6 eV", "−6.8 eV", "−3.4 eV", "−1.51 eV"],
            answer: 2,
            why: "−13.6/4 = −3.4 eV.",
          },
          {
            q: "An electron drops from n=3 to n=2. It…",
            options: ["absorbs a photon", "emits a photon", "emits two photons", "nothing"],
            answer: 1,
            why: "Downward jump releases E₃−E₂ as one photon.",
          },
        ],
      },
      {
        id: "mod-nuclear",
        topicId: "modern",
        title: "Nuclei & Decay",
        minutes: 3,
        hook: "Half-life is a coin-flip clock. Randomness at the single atom, perfect predictability at the billion-atom scale.",
        cards: [
          {
            heading: "Three decays",
            body: "Alpha: eject a helium nucleus (A−4, Z−2). Beta⁻: neutron→proton + electron (Z+1). Gamma: excited nucleus relaxes (no A/Z change). Balance A and Z in every equation.",
            formula: "ᴬZX → ᴬ⁻⁴Y + ⁴₂He (α)",
          },
          {
            heading: "Half-life",
            body: "After each half-life, half of what's left decays. It's exponential: never 'all gone', just halving forever.",
            formula: "N(t) = N₀·(½)^(t/T½)",
            tip: "3 half-lives → 1/8 left. That quick fraction is what problems ask for.",
          },
          {
            heading: "Mass defect = energy",
            body: "Nuclei weigh less than their parts; the missing mass is binding energy holding them together. Fission splits heavy nuclei; fusion joins light ones — both move toward iron, both release energy.",
            formula: "E = Δm·c²",
          },
        ],
        pitfalls: ["Forgetting the antineutrino in beta decay (it carries missing energy).", "Linear thinking: '2 half-lives = all gone'."],
        checks: [
          {
            q: "After 4 half-lives, the fraction remaining is…",
            options: ["1/4", "1/8", "1/16", "1/32"],
            answer: 2,
            why: "(½)⁴ = 1/16.",
          },
          {
            q: "Alpha decay changes the mass number by…",
            options: ["0", "−1", "−2", "−4"],
            answer: 3,
            why: "An alpha particle is ⁴He: A drops by 4.",
          },
        ],
      },
    ],
  },
  {
    id: "relativity",
    title: "Relativity & Astro",
    emoji: "🌌",
    color: "from-indigo-500 to-blue-800",
    accent: "#818cf8",
    blurb: "Spacetime tricks and star math — the wow-factor finale.",
    lessons: [
      {
        id: "rel-sr",
        topicId: "relativity",
        title: "Special Relativity Essentials",
        minutes: 4,
        hook: "The speed of light never changes. Everything else — time, length, 'simultaneous' — bends around that fact.",
        cards: [
          {
            heading: "Two postulates",
            body: "Physics is the same in every inertial frame, and c is c for all observers. Accept those and time dilation and length contraction follow automatically.",
          },
          {
            heading: "Gamma does the work",
            body: "One factor γ = 1/√(1−v²/c²) controls everything. Moving clocks run slow (Δt = γΔt₀), moving rods shrink (L = L₀/γ), moving mass-energy grows (E = γmc²).",
            formula: "γ = 1/√(1 − v²/c²)",
            tip: "γ = 1 at rest, ≈1 below 0.1c, =2 at 0.87c. Know those landmarks.",
          },
          {
            heading: "E = mc², the full version",
            body: "Total energy: E² = (pc)² + (mc²)². Mass is frozen energy; light has momentum without mass. Particle physics is this equation with bookkeeping.",
            formula: "E² = (pc)² + (mc²)²",
          },
        ],
        pitfalls: ["Applying dilation to the wrong clock — the moving clock is the one that runs slow as seen by you.", "Using Galilean velocity addition near c."],
        checks: [
          {
            q: "At v = 0.87c, γ ≈ 2. A 1-second ship tick looks like…",
            options: ["0.5 s", "1 s", "2 s", "4 s"],
            answer: 2,
            why: "Δt = γΔt₀ = 2 s — moving clocks run slow.",
          },
          {
            q: "A photon's rest mass is…",
            options: ["tiny", "m = E/c²", "zero", "infinite"],
            answer: 2,
            why: "Photons have energy and momentum but zero rest mass.",
          },
        ],
      },
      {
        id: "rel-astro",
        topicId: "relativity",
        title: "Astrophysics Quick Wins",
        minutes: 3,
        hook: "Stars are exam gold: a handful of formulas explain their color, power, and fate.",
        cards: [
          {
            heading: "Blackbody color",
            body: "Hotter objects glow bluer and far brighter. Wien gives peak wavelength; Stefan–Boltzmann gives total power — and power scales as T⁴, so small temperature changes matter hugely.",
            formula: "λ_max = b/T · P = σAT⁴",
          },
          {
            heading: "Stellar balance",
            body: "A star is gravity crushing in vs radiation pushing out. Main-sequence stars fuse H→He in the core; when fuel runs low, they swell, collapse, or explode depending on mass.",
            tip: "Hydrostatic equilibrium is just 'net force on each shell = 0' — Newton, but spherical.",
          },
          {
            heading: "Redshift & Hubble",
            body: "Receding galaxies stretch light: z = Δλ/λ ≈ v/c for small z. Hubble's law v = H₀d says farther galaxies flee faster — the evidence for expansion.",
            formula: "v = H₀·d",
          },
        ],
        pitfalls: ["Forgetting the T⁴ — doubling T means 16× the power.", "Using Wien's law with nm vs m inconsistently."],
        checks: [
          {
            q: "Star A is twice as hot as star B (same size). A's power output is…",
            options: ["2×", "4×", "8×", "16×"],
            answer: 3,
            why: "P ∝ T⁴ → 2⁴ = 16.",
          },
          {
            q: "A galaxy's spectral lines are redshifted. It is…",
            options: ["approaching", "receding", "static", "spinning"],
            answer: 1,
            why: "Recession stretches wavelengths toward red.",
          },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = TOPICS.flatMap((t) => t.lessons);
export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);
export const getLesson = (id: string) => ALL_LESSONS.find((l) => l.id === id);
