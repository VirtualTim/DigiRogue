import { BgmTrack } from './types';

// ── 5. Volcanic Core: Magma Overdrive (E Phrygian Dominant — Heavy Stoner/Thrash Metal)
export const VOLCANIC_CORE_TRACK: BgmTrack = {
  id: 'volcanic_core',
  title: 'Magma Overdrive',
  rootMidi: 64, // E4
  bpm: 148,
  leadVoice: 'saw_hero',
  bassStyle: 'gallop',
  arpPattern: 'down',
  arpWave: 'triangle',
  drumStyle: 'rock',
  padStyle: 'stabs',
  guitarStyle: 'chug',
  bossRiff: 'chug_16',
  bossBass: 'chug_16',
  echoWet: 0.2,
  masterGain: 0.85,
  // 8-bar Phrygian Riff Verse
  sectionA: [
    { chord: [0, 'pow'], lead: [[0, 12, 2, 1.06], [2, 13, 2, 1.06], [4, 12, 2, 1.0], [6, 7, 2, 0.9], [8, 12, 4, 1.04]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.08], [4, 12, 2, 1.0], [6, 10, 2, 0.94], [8, 8, 4, 0.96], [12, 10, 4, 1.0]] },
    { chord: [0, 'maj'], lead: [[0, 16, 2, 1.1], [2, 12, 2, 1.04], [4, 12, 4, 1.04], [10, 7, 2, 0.94], [12, 12, 4, 1.04]] },
    { chord: [-2, 'min'], lead: [[0, 10, 2, 1.0], [2, 13, 2, 1.04], [4, 13, 6, 1.08], [12, 10, 4, 0.96]] },
    {
      chord: [0, 'pow'],
      lead: [[0, 12, 2, 1.08], [2, 16, 2, 1.1], [4, 19, 4, 1.14], [8, 16, 4, 1.06], [12, 12, 4, 1.04]],
      counter: [[0, 0, 4, 0.56], [8, 4, 8, 0.56]],
    },
    {
      chord: [1, 'maj'],
      lead: [[0, 17, 4, 1.12], [4, 17, 2, 1.06], [6, 13, 2, 1.0], [8, 12, 4, 1.04], [12, 13, 4, 1.06]],
      counter: [[0, 1, 8, 0.56]],
    },
    {
      chord: [3, 'maj'],
      lead: [[0, 15, 4, 1.1], [4, 14, 2, 1.02], [6, 10, 2, 0.96], [8, 15, 4, 1.08], [12, 19, 4, 1.14]],
      counter: [[0, 3, 8, 0.58]],
    },
    {
      chord: [0, 'pow'],
      lead: [[0, 16, 2, 1.12], [2, 13, 2, 1.06], [4, 12, 4, 1.08], [8, 10, 2, 1.0], [10, 12, 2, 1.04], [12, 16, 4, 1.12]],
    },
  ],
  // 4-bar Pre-Chorus Descent
  sectionB: [
    { chord: [5, 'min'], lead: [[0, 17, 4, 1.1], [4, 16, 4, 1.06], [8, 12, 8, 1.06]] },
    { chord: [3, 'maj'], lead: [[0, 15, 4, 1.08], [4, 14, 4, 1.04], [8, 10, 8, 1.02]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.08], [4, 12, 4, 1.04], [8, 8, 8, 1.0]] },
    { chord: [0, 'maj'], lead: [[0, 12, 2, 1.08], [2, 12, 2, 1.1], [4, 16, 4, 1.14], [8, 19, 8, 1.18]] },
  ],
  // 8-bar Huge Melodic Metal Chorus
  sectionC: [
    {
      chord: [5, 'min'], // Am
      lead: [[0, 17, 6, 1.14], [6, 16, 2, 1.04], [8, 12, 4, 1.06], [12, 17, 4, 1.12]],
      counter: [[0, 5, 8, 0.58], [8, 12, 8, 0.6]],
    },
    {
      chord: [1, 'maj'], // F
      lead: [[0, 13, 2, 1.06], [2, 17, 2, 1.1], [4, 20, 4, 1.16], [8, 17, 4, 1.1], [12, 13, 4, 1.04]],
      counter: [[0, 1, 8, 0.56], [8, 8, 8, 0.58]],
    },
    {
      chord: [3, 'maj'], // G
      lead: [[0, 15, 6, 1.12], [6, 14, 2, 1.02], [8, 10, 4, 1.02], [12, 15, 4, 1.1]],
      counter: [[0, 3, 8, 0.56], [8, 10, 8, 0.58]],
    },
    {
      chord: [0, 'maj'], // E
      lead: [[0, 16, 6, 1.14], [6, 12, 2, 1.04], [8, 12, 4, 1.08], [12, 16, 4, 1.12]],
      counter: [[0, 4, 8, 0.58], [8, 7, 8, 0.6]],
    },
    {
      chord: [5, 'min'], // Am soar!
      lead: [[0, 20, 6, 1.18], [6, 19, 2, 1.08], [8, 17, 4, 1.12], [12, 16, 4, 1.08]],
      counter: [[0, 12, 8, 0.62], [8, 8, 8, 0.6]],
    },
    {
      chord: [1, 'maj'], // F
      lead: [[0, 17, 4, 1.14], [4, 13, 4, 1.06], [8, 17, 4, 1.12], [12, 20, 4, 1.18]],
      counter: [[0, 8, 8, 0.6], [8, 13, 8, 0.62]],
    },
    {
      chord: [-2, 'min'], // Dm
      lead: [[0, 19, 4, 1.16], [4, 17, 4, 1.12], [8, 13, 4, 1.06], [12, 13, 4, 1.04]],
      counter: [[0, 10, 8, 0.6], [8, 5, 8, 0.58]],
    },
    {
      chord: [0, 'pow'], // E5 slam
      lead: [[0, 16, 2, 1.14], [2, 13, 2, 1.08], [4, 12, 4, 1.1], [8, 16, 4, 1.14], [12, 19, 4, 1.18]],
      counter: [[0, 0, 8, 0.62], [8, 7, 8, 0.66]],
    },
  ],
  // 8-bar Half-Time Caldera Breakdown Bridge
  sectionD: [
    { chord: [0, 'pow'], lead: [[0, 12, 8, 0.96], [8, 7, 8, 1.0]] },
    { chord: [1, 'maj'], lead: [[0, 13, 8, 1.0], [8, 17, 8, 1.04]] },
    { chord: [-2, 'min'], lead: [[0, 13, 6, 1.0], [8, 10, 8, 0.96]] },
    { chord: [0, 'maj'], lead: [[0, 12, 12, 0.98]] },
    { chord: [1, 'pow'], lead: [[0, 13, 4, 1.02], [4, 16, 4, 1.06], [8, 17, 8, 1.1]] },
    { chord: [3, 'pow'], lead: [[0, 15, 4, 1.04], [4, 17, 4, 1.08], [8, 19, 8, 1.12]] },
    { chord: [1, 'pow'], lead: [[0, 20, 4, 1.14], [4, 20, 4, 1.1], [8, 17, 4, 1.08], [12, 16, 4, 1.06]] },
    { chord: [0, 'pow'], lead: [[0, 16, 2, 1.1], [4, 13, 2, 1.08], [8, 16, 2, 1.12], [12, 19, 4, 1.16]] },
  ],
  arrangement: [
    { section: 'A', label: 'Main Riff', energy: 'intro', leadVoice: 'brass' },
    { section: 'A', label: 'Verse 1', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'brass' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'organ_lead' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'brass', drumStyle: 'industrial', bassStyle: 'pedal_float' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero', drumStyle: 'battle_ff6' },
  ],
};
