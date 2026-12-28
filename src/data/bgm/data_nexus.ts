import { BgmTrack } from './types';

// ── 14. Data Nexus: Quantum Nexus (Eb Lydian — Futuristic Progressive Fusion)
export const DATA_NEXUS_TRACK: BgmTrack = {
  id: 'data_nexus',
  title: 'Quantum Nexus',
  rootMidi: 63, // Eb4
  bpm: 138,
  swing: 0.03,
  leadVoice: 'bell_lead',
  bassStyle: 'octave_16',
  arpPattern: 'fast16',
  arpWave: 'triangle',
  drumStyle: 'cyber',
  padStyle: 'shimmer',
  guitarStyle: 'post_punk',
  bossRiff: 'sync_drop',
  bossBass: 'octave_drive',
  echoWet: 0.3,
  masterGain: 0.85,
  // 8-bar Lydian Prism Verse
  sectionA: [
    { chord: [0, 'maj7'], lead: [[0, 4, 2, 0.94], [2, 7, 2, 0.96], [4, 11, 2, 1.0], [6, 14, 2, 1.04], [8, 12, 4, 0.98], [12, 7, 4, 0.9]] },
    { chord: [-3, 'min7'], lead: [[0, 9, 2, 0.96], [2, 12, 2, 1.0], [4, 16, 4, 1.06], [8, 14, 2, 1.0], [10, 12, 2, 0.94], [12, 9, 4, 0.9]] },
    { chord: [2, 'maj'], lead: [[0, 14, 2, 1.02], [2, 11, 2, 0.96], [4, 6, 4, 0.92], [8, 14, 4, 1.04], [12, 18, 4, 1.08]] }, // Lydian F!
    { chord: [7, 'sus2'], lead: [[0, 16, 4, 1.04], [4, 14, 4, 1.0], [8, 11, 4, 0.96], [12, 14, 4, 1.0]] },
    {
      chord: [0, 'maj7'],
      lead: [[0, 16, 4, 1.06], [4, 14, 2, 1.0], [6, 11, 2, 0.96], [8, 19, 4, 1.1], [12, 14, 4, 1.0]],
      counter: [[0, 0, 8, 0.44], [8, 7, 8, 0.46]],
    },
    {
      chord: [-3, 'min7'],
      lead: [[0, 19, 4, 1.08], [4, 16, 4, 1.02], [8, 12, 4, 0.96], [12, 16, 4, 1.02]],
      counter: [[0, -3, 8, 0.44]],
    },
    {
      chord: [2, 'maj'],
      lead: [[0, 18, 4, 1.08], [4, 14, 4, 1.0], [8, 18, 4, 1.06], [12, 21, 4, 1.1]],
      counter: [[0, 2, 8, 0.46]],
    },
    {
      chord: [7, 'maj'],
      lead: [[0, 19, 4, 1.08], [4, 16, 4, 1.02], [8, 14, 4, 1.0], [12, 11, 4, 0.96]],
    },
  ],
  // 4-bar Quantum Ascent Pre-Chorus
  sectionB: [
    { chord: [5, 'maj7'], lead: [[0, 12, 4, 1.0], [4, 16, 4, 1.04], [8, 19, 8, 1.1]] },
    { chord: [4, 'min7'], lead: [[0, 14, 4, 1.02], [4, 16, 4, 1.06], [8, 19, 8, 1.1]] },
    { chord: [2, 'maj'], lead: [[0, 14, 4, 1.04], [4, 18, 4, 1.08], [8, 21, 8, 1.12]] },
    { chord: [7, 'sus2'], lead: [[0, 19, 4, 1.08], [4, 16, 4, 1.04], [8, 19, 8, 1.12]] },
  ],
  // 8-bar Ecstatic Fusion Chorus
  sectionC: [
    {
      chord: [5, 'maj7'], // Abmaj7
      lead: [[0, 16, 6, 1.08], [6, 14, 2, 0.98], [8, 12, 4, 1.0], [12, 16, 4, 1.06]],
      counter: [[0, 5, 8, 0.5], [8, 9, 8, 0.52]],
    },
    {
      chord: [7, 'maj'], // Bb
      lead: [[0, 14, 4, 1.04], [4, 16, 4, 1.08], [8, 19, 6, 1.12]],
      counter: [[0, 7, 8, 0.5], [8, 11, 8, 0.52]],
    },
    {
      chord: [4, 'min7'], // Gm7
      lead: [[0, 16, 4, 1.08], [4, 14, 4, 1.02], [8, 11, 4, 0.98], [12, 14, 4, 1.02]],
      counter: [[0, 4, 8, 0.5], [8, 7, 8, 0.5]],
    },
    {
      chord: [-3, 'min7'], // Cm7
      lead: [[0, 12, 4, 1.02], [4, 16, 4, 1.06], [8, 19, 4, 1.1], [12, 16, 4, 1.04]],
      counter: [[0, -3, 8, 0.5], [8, 4, 8, 0.52]],
    },
    {
      chord: [5, 'maj7'], // Abmaj7 apex!
      lead: [[0, 21, 6, 1.12], [6, 19, 2, 1.04], [8, 16, 4, 1.06], [12, 19, 4, 1.1]],
      counter: [[0, 9, 8, 0.54], [8, 12, 8, 0.54]],
    },
    {
      chord: [7, 'maj'], // Bb
      lead: [[0, 19, 4, 1.1], [4, 16, 4, 1.04], [8, 14, 4, 1.02], [12, 19, 4, 1.1]],
      counter: [[0, 11, 8, 0.54], [8, 7, 8, 0.52]],
    },
    {
      chord: [2, 'maj'], // F lydian shine
      lead: [[0, 18, 6, 1.1], [6, 14, 2, 1.0], [8, 11, 4, 0.98], [12, 14, 4, 1.04]],
      counter: [[0, 6, 8, 0.52], [8, 2, 8, 0.5]],
    },
    {
      chord: [7, 'sus2'], // Bbsus2 resolve
      lead: [[0, 16, 4, 1.06], [4, 14, 4, 1.02], [8, 16, 4, 1.06], [12, 19, 4, 1.1]],
      counter: [[0, 7, 8, 0.54], [8, 11, 8, 0.56]],
    },
  ],
  // 8-bar Dreamy Prism Breakdown Bridge
  sectionD: [
    { chord: [0, 'maj7'], lead: [[0, 11, 8, 0.88], [8, 14, 8, 0.92]] },
    { chord: [5, 'maj7'], lead: [[0, 12, 8, 0.9], [8, 16, 8, 0.94]] },
    { chord: [2, 'maj'], lead: [[0, 14, 8, 0.92], [8, 18, 8, 0.98]] },
    { chord: [7, 'sus2'], lead: [[0, 14, 8, 0.94], [8, 16, 8, 0.98]] },
    { chord: [-3, 'min7'], lead: [[0, 12, 4, 0.94], [4, 16, 4, 1.0], [8, 19, 8, 1.04]] },
    { chord: [5, 'maj7'], lead: [[0, 16, 4, 0.98], [4, 19, 4, 1.04], [8, 21, 8, 1.08]] },
    { chord: [2, 'maj'], lead: [[0, 18, 4, 1.02], [4, 14, 4, 0.98], [8, 18, 8, 1.06]] },
    { chord: [7, 'maj'], lead: [[0, 19, 4, 1.04], [4, 16, 4, 1.0], [8, 19, 8, 1.1]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'crystal', drumStyle: 'ambient_pulse' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'bell_lead' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'brass' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'crystal' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'brass' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'crystal', guitarStyle: 'none', bassStyle: 'pedal_float' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero' },
  ],
};
