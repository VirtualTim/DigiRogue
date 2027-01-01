import { BgmTrack } from './types';

// ── 13. Virus Core: Viral Override (G Phrygian — Dark Mid-Tempo Industrial / Cyber-Metal)
export const VIRUS_CORE_TRACK: BgmTrack = {
  id: 'virus_core',
  title: 'Viral Override',
  rootMidi: 55, // G3 — warm, menacing baritone register without shrill highs
  bpm: 122,
  leadVoice: 'brass',
  bassStyle: 'sync_rock',
  arpPattern: 'offbeat',
  arpWave: 'triangle',
  drumStyle: 'rock',
  padStyle: 'swell',
  guitarStyle: 'chug',
  bossRiff: 'industrial_stomp',
  bossBass: 'sync_drop',
  echoWet: 0.28,
  masterGain: 0.8,
  // 8-bar Corrupted Kernel Verse
  sectionA: [
    { chord: [0, 'min'], lead: [[0, 0, 2, 0.94], [2, 1, 2, 0.96], [4, 0, 1, 0.78], [6, 7, 2, 0.92], [8, 7, 2, 0.94], [10, 7, 2, 0.9], [12, 3, 2, 0.88], [14, 1, 2, 0.9]] },
    { chord: [1, 'maj'], lead: [[0, 1, 2, 0.94], [2, 5, 2, 0.94], [4, 8, 4, 0.98], [8, 8, 2, 0.92], [10, 5, 2, 0.88], [12, 1, 4, 0.9]] },
    { chord: [-2, 'min'], lead: [[0, 5, 2, 0.92], [2, 8, 2, 0.94], [4, 10, 4, 0.96], [10, 5, 2, 0.88], [12, 3, 4, 0.88]] },
    { chord: [0, 'dim'], lead: [[0, 6, 2, 0.96], [2, 3, 2, 0.9], [4, 0, 2, 0.86], [6, 6, 2, 0.94], [8, 12, 4, 0.98], [12, 13, 4, 0.98]] },
    {
      chord: [0, 'min'],
      lead: [[0, 12, 2, 0.96], [2, 13, 2, 0.98], [4, 12, 2, 0.94], [6, 7, 2, 0.9], [8, 15, 4, 1.0], [12, 13, 4, 0.96]],
      counter: [[0, 0, 4, 0.5], [8, 3, 8, 0.5]],
    },
    {
      chord: [1, 'maj'],
      lead: [[0, 13, 2, 0.96], [2, 17, 2, 0.98], [4, 20, 4, 1.0], [8, 17, 4, 0.96], [12, 13, 4, 0.94]],
    },
    {
      chord: [-2, 'min'],
      lead: [[0, 17, 4, 0.98], [4, 15, 4, 0.94], [8, 10, 4, 0.92], [12, 13, 4, 0.94]],
    },
    {
      chord: [-5, 'dom7'],
      lead: [[0, 12, 2, 0.96], [2, 11, 2, 0.92], [4, 14, 2, 0.98], [6, 12, 2, 0.94], [8, 11, 4, 0.92], [12, 7, 4, 0.9]],
    },
  ],
  // 4-bar Virus Surge Pre-Chorus
  sectionB: [
    { chord: [0, 'dim'], lead: [[0, 6, 4, 0.96], [4, 9, 4, 0.98], [8, 12, 8, 1.0]] },
    { chord: [1, 'maj'], lead: [[0, 8, 4, 0.96], [4, 12, 4, 0.98], [8, 13, 8, 1.0]] },
    { chord: [3, 'pow'], lead: [[0, 10, 4, 0.98], [4, 13, 4, 1.0], [8, 15, 8, 1.02]] },
    { chord: [-5, 'dom7'], lead: [[0, 12, 2, 0.98], [2, 14, 2, 0.98], [4, 14, 4, 1.0], [8, 19, 8, 1.02]] },
  ],
  // 8-bar Heavy Core-Breach Chorus
  sectionC: [
    {
      chord: [3, 'pow'], // Bb
      lead: [[0, 15, 4, 1.0], [4, 13, 2, 0.96], [6, 12, 2, 0.92], [8, 10, 4, 0.92], [12, 15, 4, 0.98]],
      counter: [[0, 3, 8, 0.52], [8, 10, 8, 0.54]],
    },
    {
      chord: [1, 'maj'], // Ab
      lead: [[0, 13, 4, 0.98], [4, 12, 2, 0.94], [6, 8, 2, 0.9], [8, 13, 4, 0.96], [12, 17, 4, 1.0]],
      counter: [[0, 1, 8, 0.52], [8, 8, 8, 0.54]],
    },
    {
      chord: [5, 'min'], // Cm
      lead: [[0, 15, 4, 1.0], [4, 12, 2, 0.94], [6, 8, 2, 0.9], [8, 12, 4, 0.96], [12, 15, 4, 0.98]],
      counter: [[0, 5, 8, 0.52], [8, 12, 8, 0.54]],
    },
    {
      chord: [-5, 'dom7'], // D7
      lead: [[0, 14, 4, 0.98], [4, 11, 4, 0.94], [8, 14, 4, 0.98], [12, 16, 4, 1.02]],
      counter: [[0, -5, 8, 0.54], [8, 2, 8, 0.56]],
    },
    {
      chord: [3, 'pow'], // Bb peak
      lead: [[0, 19, 4, 1.02], [4, 15, 4, 0.96], [8, 13, 4, 0.94], [12, 17, 4, 1.0]],
      counter: [[0, 10, 8, 0.54], [8, 7, 8, 0.54]],
    },
    {
      chord: [1, 'maj'], // Ab
      lead: [[0, 20, 4, 1.02], [4, 17, 4, 0.98], [8, 13, 4, 0.96], [12, 8, 4, 0.94]],
      counter: [[0, 8, 8, 0.54], [8, 1, 8, 0.52]],
    },
    {
      chord: [0, 'dim'], // Gdim tension
      lead: [[0, 18, 4, 1.0], [4, 15, 4, 0.96], [8, 12, 4, 0.94], [12, 13, 4, 0.96]],
      counter: [[0, 6, 8, 0.56], [8, 0, 8, 0.54]],
    },
    {
      chord: [-5, 'dom7'], // D7 slam
      lead: [[0, 14, 2, 1.0], [2, 14, 2, 0.98], [4, 11, 4, 0.96], [8, 14, 4, 1.0], [12, 14, 4, 1.02]],
      counter: [[0, -5, 8, 0.56], [8, 7, 8, 0.58]],
    },
  ],
  // 8-bar Dark Signal Breakdown Bridge
  sectionD: [
    { chord: [0, 'min'], lead: [[0, 7, 6, 0.86], [8, 7, 4, 0.88], [12, 7, 4, 0.84]] },
    { chord: [1, 'maj'], lead: [[0, 8, 6, 0.88], [8, 5, 4, 0.84], [12, 1, 4, 0.82]] },
    { chord: [-2, 'min'], lead: [[0, 5, 6, 0.86], [8, 8, 4, 0.88], [12, 10, 4, 0.9]] },
    { chord: [0, 'dim'], lead: [[0, 6, 6, 0.9], [8, 12, 4, 0.94], [12, 13, 4, 0.96]] },
    { chord: [0, 'min'], lead: [[0, 12, 4, 0.94], [4, 13, 4, 0.96], [8, 12, 8, 0.94]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 0.96], [4, 17, 4, 0.98], [8, 13, 8, 0.96]] },
    { chord: [3, 'pow'], lead: [[0, 15, 4, 0.98], [4, 13, 4, 0.96], [8, 17, 8, 1.0]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 0.98], [4, 14, 4, 1.0], [8, 19, 8, 1.02]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'brass', drumStyle: 'ambient_pulse', bassStyle: 'pulse_sub', arpPattern: 'none', guitarStyle: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'brass', drumStyle: 'cathedral' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'square_lead', drumStyle: 'tribal' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero', drumStyle: 'rock', arpPattern: 'broken' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'square_lead', drumStyle: 'rock' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'brass', drumStyle: 'ambient_pulse', bassStyle: 'pedal_float', arpPattern: 'none', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero', drumStyle: 'battle_ff6', arpPattern: 'broken' },
  ],
};
