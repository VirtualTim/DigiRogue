import { BgmTrack } from './types';

// ── 13. Virus Core: Unholy Liturgy (G Harmonic Minor — Evil Cathedral / Cult Mass)
export const VIRUS_CORE_TRACK: BgmTrack = {
  id: 'virus_core',
  title: 'Unholy Liturgy',
  rootMidi: 55, // G3 — deep cathedral organ & baritone choir register
  bpm: 100, // Slow, solemn, ominous ritual march
  leadVoice: 'organ_lead',
  bassStyle: 'pulse_sub',
  arpPattern: 'none',
  arpWave: 'sine',
  drumStyle: 'cathedral',
  padStyle: 'choir',
  guitarStyle: 'tremolo',
  bossRiff: 'cathedral_power',
  bossBass: 'walking_drive',
  echoWet: 0.36, // Cavernous cathedral echo
  masterGain: 1.0, // Compensate for low register & sparse liturgical arrangement
  // 8-bar Dies Irae-inspired Evil Organ Chant (stays low so pipe-organ octave stays rich, never shrill)
  sectionA: [
    {
      chord: [0, 'min'], // Gm
      lead: [[0, 3, 3, 1.08], [3, 2, 1, 0.96], [4, 3, 2, 1.06], [6, 0, 2, 1.04], [8, 2, 2, 1.04], [10, -1, 2, 1.08], [12, 0, 4, 1.12]],
      counter: [[0, -5, 16, 0.56]],
    },
    {
      chord: [6, 'dim'], // C#dim — Diabolus in Musica tritone
      lead: [[0, 0, 4, 1.06], [4, 6, 4, 1.12], [8, 3, 4, 1.06], [12, 2, 4, 1.02]],
      counter: [[0, -6, 16, 0.56]],
    },
    {
      chord: [1, 'maj'], // Ab — Neapolitan shadow
      lead: [[0, 1, 4, 1.06], [4, 3, 2, 1.04], [6, 5, 2, 1.08], [8, 1, 4, 1.04], [12, 0, 4, 1.06]],
      counter: [[0, -4, 16, 0.56]],
    },
    {
      chord: [-5, 'dom7'], // D7 — sinister harmonic minor turn
      lead: [[0, -1, 4, 1.08], [4, 0, 2, 1.04], [6, 2, 2, 1.08], [8, -1, 4, 1.1], [12, -5, 4, 1.04]],
      counter: [[0, -5, 8, 0.58], [8, -1, 8, 0.58]],
    },
    {
      chord: [0, 'min'], // Gm
      lead: [[0, 7, 4, 1.1], [4, 6, 2, 1.04], [6, 7, 2, 1.08], [8, 3, 4, 1.06], [12, 2, 4, 1.04]],
      counter: [[0, 0, 8, 0.6], [8, -5, 8, 0.6]],
    },
    {
      chord: [-4, 'aug'], // Eb+ — cursed augmented swell
      lead: [[0, 3, 4, 1.08], [4, 7, 4, 1.12], [8, 11, 4, 1.14], [12, 8, 4, 1.08]],
      counter: [[0, -4, 8, 0.6], [8, 0, 8, 0.6]],
    },
    {
      chord: [5, 'min'], // Cm — solemn lament
      lead: [[0, 8, 4, 1.1], [4, 7, 2, 1.04], [6, 5, 2, 1.04], [8, 3, 4, 1.06], [12, 0, 4, 1.04]],
      counter: [[0, 5, 8, 0.6], [8, 0, 8, 0.58]],
    },
    {
      chord: [-5, 'dom7'], // D7
      lead: [[0, 6, 4, 1.12], [4, 7, 4, 1.1], [8, 11, 4, 1.12], [12, 7, 4, 1.08]],
      counter: [[0, -5, 8, 0.62], [8, 2, 8, 0.64]],
    },
  ],
  // 4-bar Rising Cult Incantation Pre-Chorus
  sectionB: [
    { chord: [-4, 'aug'], lead: [[0, 3, 4, 1.08], [4, 7, 4, 1.1], [8, 11, 8, 1.14]] },
    { chord: [5, 'min'], lead: [[0, 8, 4, 1.1], [4, 5, 4, 1.08], [8, 12, 8, 1.14]] },
    { chord: [6, 'dim'], lead: [[0, 6, 4, 1.12], [4, 9, 4, 1.14], [8, 12, 8, 1.16]] },
    { chord: [-5, 'dom7'], lead: [[0, 11, 4, 1.14], [4, 7, 4, 1.12], [8, 11, 4, 1.16], [12, 7, 4, 1.12]] },
  ],
  // 8-bar Grand Black Mass Chorus
  sectionC: [
    {
      chord: [0, 'min'], // Gm
      lead: [[0, 12, 6, 1.14], [6, 11, 2, 1.06], [8, 12, 4, 1.12], [12, 7, 4, 1.08]],
      counter: [[0, 0, 8, 0.66], [8, 3, 8, 0.66]],
    },
    {
      chord: [-4, 'maj7'], // Ebmaj7 — towering nave
      lead: [[0, 8, 6, 1.12], [6, 7, 2, 1.06], [8, 3, 4, 1.08], [12, 7, 4, 1.1]],
      counter: [[0, -4, 8, 0.66], [8, 3, 8, 0.66]],
    },
    {
      chord: [6, 'dim'], // C#dim — occult dissonance
      lead: [[0, 6, 4, 1.14], [4, 9, 4, 1.12], [8, 12, 4, 1.16], [12, 9, 4, 1.1]],
      counter: [[0, 6, 8, 0.68], [8, 0, 8, 0.66]],
    },
    {
      chord: [-5, 'dom7'], // D7
      lead: [[0, 11, 4, 1.14], [4, 7, 4, 1.1], [8, 2, 4, 1.06], [12, 7, 4, 1.12]],
      counter: [[0, -5, 8, 0.68], [8, 2, 8, 0.7]],
    },
    {
      chord: [5, 'min'], // Cm — choir swells
      lead: [[0, 12, 4, 1.16], [4, 8, 4, 1.1], [8, 14, 4, 1.16], [12, 12, 4, 1.12]],
      counter: [[0, 5, 8, 0.68], [8, 8, 8, 0.68]],
    },
    {
      chord: [1, 'maj'], // Ab — dark procession
      lead: [[0, 13, 6, 1.16], [6, 12, 2, 1.1], [8, 8, 4, 1.1], [12, 5, 4, 1.06]],
      counter: [[0, 1, 8, 0.68], [8, 8, 8, 0.66]],
    },
    {
      chord: [0, 'dim'], // Gdim — corrupted altar
      lead: [[0, 12, 4, 1.14], [4, 6, 4, 1.12], [8, 9, 4, 1.14], [12, 6, 4, 1.1]],
      counter: [[0, 0, 8, 0.68], [8, 6, 8, 0.7]],
    },
    {
      chord: [-5, 'dom7'], // D7 — menacing cadence
      lead: [[0, 7, 4, 1.14], [4, 6, 4, 1.1], [8, 2, 4, 1.08], [12, -1, 4, 1.12]],
      counter: [[0, -5, 8, 0.7], [8, 2, 8, 0.72]],
    },
  ],
  // 8-bar Tolling Sanctuary Bells & Hollow Echoes (Intro & Solo Organ Bridge)
  sectionD: [
    { chord: [0, 'min'], lead: [[0, 0, 8, 1.06], [8, 6, 8, 1.08]] }, // G -> C# tritone bell
    { chord: [1, 'maj'], lead: [[0, 1, 8, 1.06], [8, 0, 8, 1.04]] }, // Ab -> G lament
    { chord: [6, 'dim'], lead: [[0, 6, 8, 1.1], [8, 3, 8, 1.06]] },
    { chord: [-5, 'dom7'], lead: [[0, 2, 8, 1.08], [8, -1, 8, 1.1]] },
    { chord: [0, 'min'], lead: [[0, 7, 8, 1.08], [8, 3, 8, 1.06]] },
    { chord: [-4, 'aug'], lead: [[0, 3, 8, 1.1], [8, -1, 8, 1.1]] },
    { chord: [5, 'min'], lead: [[0, 5, 8, 1.1], [8, 0, 8, 1.08]] },
    { chord: [-5, 'dom7'], lead: [[0, 2, 8, 1.12], [8, -1, 8, 1.14]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'bell_lead', drumStyle: 'ambient_pulse', bassStyle: 'pedal_float', padStyle: 'choir', arpPattern: 'none', guitarStyle: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'organ_lead', drumStyle: 'cathedral', arpPattern: 'none' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'brass', drumStyle: 'tribal', arpPattern: 'none' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass', drumStyle: 'cathedral', arpPattern: 'sparkle' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'organ_lead', drumStyle: 'cathedral', arpPattern: 'sparkle' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'organ_lead', drumStyle: 'ambient_pulse', bassStyle: 'pedal_float', padStyle: 'organ', arpPattern: 'none', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero', drumStyle: 'cathedral', arpPattern: 'sparkle' },
  ],
};
