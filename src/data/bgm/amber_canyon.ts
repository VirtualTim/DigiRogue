import { BgmTrack } from './types';

// ── 3. Amber Canyon: Iron Mirage (D Dorian — Western Desert Rock × Frontier March)
export const AMBER_CANYON_TRACK: BgmTrack = {
  id: 'amber_canyon',
  title: 'Iron Mirage',
  rootMidi: 62, // D4
  bpm: 136,
  leadVoice: 'brass',
  bassStyle: 'gallop',
  arpPattern: 'offbeat',
  arpWave: 'triangle',
  drumStyle: 'tribal',
  padStyle: 'swell',
  guitarStyle: 'tremolo',
  bossRiff: 'gallop',
  bossBass: 'gallop',
  echoWet: 0.3,
  masterGain: 0.85,
  // 8-bar Frontier Verse (Morricone D -> G -> C -> Dm wide heroic silhouettes)
  sectionA: [
    {
      chord: [0, 'min'], // Dm
      lead: [[0, 0, 2, 0.94], [2, 7, 6, 1.0], [8, 10, 4, 0.98], [12, 9, 4, 0.92]],
      counter: [[0, 0, 8, 0.38]],
    },
    {
      chord: [5, 'maj'], // G (Dorian bright IV!)
      lead: [[0, 9, 6, 0.98], [6, 7, 2, 0.84], [8, 5, 4, 0.88], [12, 9, 4, 0.94]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 10, 2, 0.96], [2, 12, 2, 0.98], [4, 14, 6, 1.04], [10, 12, 2, 0.9], [12, 10, 4, 0.92]],
    },
    {
      chord: [0, 'pow'], // D5 open canyon ring
      lead: [[0, 7, 8, 1.0], [10, 5, 2, 0.86], [12, 7, 4, 0.96]],
    },
    // A2: gallops higher
    {
      chord: [0, 'min'], // Dm
      lead: [[0, 12, 2, 1.02], [2, 10, 2, 0.94], [4, 7, 4, 0.96], [8, 12, 4, 1.0], [12, 14, 4, 1.04]],
      counter: [[0, 0, 8, 0.42], [8, 7, 8, 0.44]],
    },
    {
      chord: [5, 'maj'], // G
      lead: [[0, 14, 6, 1.04], [6, 12, 2, 0.92], [8, 9, 4, 0.94], [12, 12, 4, 0.98]],
    },
    {
      chord: [-4, 'maj'], // Bb dusty drop
      lead: [[0, 10, 4, 0.98], [4, 8, 4, 0.94], [8, 12, 4, 1.0], [12, 15, 4, 1.06]],
    },
    {
      chord: [-5, 'dom7'], // A7 snap!
      lead: [[0, 14, 4, 1.02], [4, 11, 4, 0.96], [8, 7, 4, 0.94], [12, 14, 4, 1.04]],
    },
  ],
  // 4-bar Tension Pre-Chorus
  sectionB: [
    {
      chord: [-4, 'maj'], // Bb
      lead: [[0, 8, 4, 0.98], [4, 10, 4, 1.0], [8, 15, 8, 1.08]],
      counter: [[0, -4, 8, 0.48], [8, 3, 8, 0.5]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 10, 4, 1.0], [4, 12, 4, 1.02], [8, 17, 8, 1.1]],
      counter: [[0, -2, 8, 0.5], [8, 5, 8, 0.52]],
    },
    {
      chord: [5, 'maj'], // G
      lead: [[0, 14, 4, 1.04], [4, 12, 4, 0.98], [8, 9, 4, 0.96], [12, 12, 4, 1.02]],
    },
    {
      chord: [-5, 'dom7'], // A7 dramatic western standoff
      lead: [[0, 14, 4, 1.06], [4, 11, 4, 1.0], [8, 14, 4, 1.08], [12, 16, 4, 1.12]],
      counter: [[0, -5, 8, 0.58], [8, 2, 8, 0.62]],
    },
  ],
  // 8-bar Frontier Charge Chorus
  sectionC: [
    {
      chord: [3, 'maj'], // F
      lead: [[0, 12, 4, 1.08], [4, 15, 2, 1.04], [6, 17, 2, 1.08], [8, 15, 4, 1.02], [12, 12, 4, 0.98]],
      counter: [[0, 3, 8, 0.54], [8, 7, 8, 0.54]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 14, 6, 1.08], [6, 12, 2, 0.94], [8, 10, 4, 0.98], [12, 7, 4, 0.94]],
      counter: [[0, -2, 8, 0.52], [8, 5, 8, 0.52]],
    },
    {
      chord: [0, 'min'], // Dm
      lead: [[0, 12, 4, 1.04], [4, 10, 2, 0.96], [6, 7, 2, 0.92], [8, 10, 4, 1.0], [12, 14, 4, 1.06]],
      counter: [[0, 0, 8, 0.52], [8, 7, 8, 0.54]],
    },
    {
      chord: [5, 'maj'], // G
      lead: [[0, 14, 4, 1.06], [4, 12, 4, 1.0], [8, 9, 8, 0.98]],
      counter: [[0, 5, 8, 0.52], [8, 9, 8, 0.52]],
    },
    {
      chord: [3, 'maj'], // F
      lead: [[0, 17, 6, 1.12], [6, 15, 2, 0.98], [8, 12, 4, 1.02], [12, 15, 4, 1.06]],
      counter: [[0, 7, 8, 0.56], [8, 10, 8, 0.56]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 14, 4, 1.06], [4, 12, 4, 1.0], [8, 14, 4, 1.06], [12, 19, 4, 1.1]],
      counter: [[0, 5, 8, 0.54], [8, 10, 8, 0.56]],
    },
    {
      chord: [-4, 'maj'], // Bb
      lead: [[0, 15, 4, 1.08], [4, 15, 4, 1.04], [8, 10, 4, 0.98], [12, 8, 4, 0.94]],
      counter: [[0, 3, 8, 0.54], [8, -4, 8, 0.52]],
    },
    {
      chord: [-5, 'pow'], // A5 slam
      lead: [[0, 12, 2, 1.06], [2, 14, 2, 1.08], [4, 16, 4, 1.12], [8, 14, 4, 1.06], [12, 7, 4, 1.0]],
      counter: [[0, -5, 8, 0.58], [8, 0, 8, 0.58]],
    },
  ],
  // 8-bar Desert Wind Bridge (echoing flute over sparse canyon pedal)
  sectionD: [
    { chord: [0, 'min7'], lead: [[0, 7, 8, 0.88], [8, 10, 8, 0.92]] },
    { chord: [5, 'maj'], lead: [[0, 9, 8, 0.9], [8, 12, 8, 0.94]] },
    { chord: [-4, 'maj7'], lead: [[0, 8, 6, 0.9], [8, 12, 8, 0.96]] },
    { chord: [0, 'sus2'], lead: [[0, 7, 12, 0.92]] },
    { chord: [0, 'min7'], lead: [[0, 12, 4, 0.94], [4, 10, 4, 0.9], [8, 7, 8, 0.92]] },
    { chord: [5, 'maj'], lead: [[0, 9, 4, 0.94], [4, 12, 4, 0.98], [8, 14, 8, 1.02]] },
    { chord: [-2, 'maj'], lead: [[0, 12, 4, 0.98], [4, 14, 4, 1.02], [8, 17, 8, 1.06]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 1.02], [4, 16, 4, 1.06], [8, 14, 4, 1.02], [12, 7, 4, 0.96]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'flute', drumStyle: 'tribal', bassStyle: 'pedal_float', guitarStyle: 'tremolo' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'saw_hero' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass', drumStyle: 'rock' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'flute', guitarStyle: 'tremolo' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'flute', drumStyle: 'tribal', bassStyle: 'pedal_float' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass', drumStyle: 'rock' },
  ],
};
