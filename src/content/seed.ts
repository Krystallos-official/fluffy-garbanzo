/** Seed data inserted into the DB on first run (only if tables are empty). */

export const SEED_EXAMS = [
  {
    title: "Mechanics Sprint",
    description: "6 rapid-fire mechanics problems. 15 minutes. Pure adrenaline.",
    duration_min: 15,
    problem_ids: ["p-mech-1", "p-mech-2", "p-mech-4", "p-mech-5", "p-mech-6", "p-mech-3"],
  },
  {
    title: "Full Mock · Paper A",
    description: "The real thing, ADHD-tuned: 12 problems across every topic, 40 minutes, one screen, zero clutter.",
    duration_min: 40,
    problem_ids: [
      "p-mech-2", "p-mech-3", "p-mech-6",
      "p-wav-2", "p-wav-3",
      "p-em-1", "p-em-3", "p-em-5",
      "p-th-1", "p-th-2",
      "p-mod-2", "p-rel-1",
    ],
  },
  {
    title: "Medal Round Gauntlet",
    description: "Difficulty 4–5 only. 8 problems, 35 minutes. For when you want to suffer (productively).",
    duration_min: 35,
    problem_ids: ["p-mech-3", "p-mech-6", "p-wav-4", "p-em-1", "p-em-4", "p-em-5", "p-th-2", "p-rel-1"],
  },
];

export const SEED_FLASHCARDS: { topic_id: string; front: string; back: string }[] = [
  { topic_id: "mechanics", front: "The SUVAT trio", back: "v = u + at · s = ut + ½at² · v² = u² + 2as" },
  { topic_id: "mechanics", front: "Work–energy theorem", back: "W_net = ΔK = ½mv² − ½mu²" },
  { topic_id: "mechanics", front: "Circular orbit speed", back: "v = √(GM/r) ; T² ∝ r³ (Kepler III)" },
  { topic_id: "mechanics", front: "Rolling without slipping", back: "v = ωR ; K = ½mv² + ½Iω²" },
  { topic_id: "waves", front: "Wave equation", back: "v = fλ ; y = A sin(kx − ωt), k = 2π/λ, ω = 2πf" },
  { topic_id: "waves", front: "Double-slit fringe spacing", back: "Δy = λD/d ; bright when d·sinθ = mλ" },
  { topic_id: "waves", front: "Snell's law + critical angle", back: "n₁sinθ₁ = n₂sinθ₂ ; sinθc = n₂/n₁ (n₁ > n₂)" },
  { topic_id: "em", front: "Coulomb & field", back: "F = kq₁q₂/r² ; E = kQ/r² = F/q" },
  { topic_id: "em", front: "RC charging", back: "V(t) = V₀(1 − e^(−t/RC)) ; τ = RC ; 63% at 1τ" },
  { topic_id: "em", front: "Faraday & Lenz", back: "ε = −dΦ/dt ; induced current opposes the flux change" },
  { topic_id: "em", front: "Charged particle in B", back: "F = qv×B ; radius r = mv/(qB)" },
  { topic_id: "thermo", front: "Ideal gas law", back: "PV = nRT = NkT ; KE_avg = (3/2)kT" },
  { topic_id: "thermo", front: "Adiabatic process", back: "Q = 0 ; PV^γ = const ; γ = Cₚ/Cᵥ" },
  { topic_id: "thermo", front: "Carnot efficiency", back: "η_max = 1 − T_C/T_H (kelvin!)" },
  { topic_id: "modern", front: "Photoelectric equation", back: "K_max = hf − φ ; f sets energy, intensity sets count" },
  { topic_id: "modern", front: "Hydrogen levels", back: "Eₙ = −13.6/n² eV ; ionization from ground = 13.6 eV" },
  { topic_id: "modern", front: "Half-life", back: "N = N₀(½)^(t/T½) ; 3 half-lives → 1/8 remains" },
  { topic_id: "relativity", front: "Lorentz factor", back: "γ = 1/√(1 − v²/c²) ; Δt = γΔt₀ ; L = L₀/γ" },
  { topic_id: "relativity", front: "Stefan–Boltzmann & Wien", back: "P = σAT⁴ ; λ_max = b/T" },
];

/** A few demo users so the leaderboard feels alive on first login. */
export const SEED_USERS = [
  { name: "Ada Lovelace", handle: "ada", email: "ada@photon.dev", password: "demo1234", avatar: "🦉", xp: 1450 },
  { name: "Richard F.", handle: "feynman_fan", email: "richard@photon.dev", password: "demo1234", avatar: "🥁", xp: 980 },
  { name: "Chien-Shiung", handle: "wu_wu", email: "chien@photon.dev", password: "demo1234", avatar: "⚛️", xp: 720 },
  { name: "Satyendra N.", handle: "bose_mode", email: "satyen@photon.dev", password: "demo1234", avatar: "🌌", xp: 310 },
];
