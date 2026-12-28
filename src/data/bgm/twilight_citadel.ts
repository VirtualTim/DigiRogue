import { BgmTrack } from './types';

// ── 6. Twilight Citadel: Twilight Keep (B Minor — Gothic Symphonic Metal)
export const TWILIGHT_CITADEL_TRACK: BgmTrack = {
  id: 'twilight_citadel',
  title: 'Twilight Keep',
  rootMidi: 59, // B3
  bpm: 116,
  leadVoice: 'organ_lead',
  bassStyle: 'walking',
  arpPattern: 'updown',
  arpWave: 'triangle',
  drumStyle: 'cathedral',
  padStyle: 'organ',
  guitarStyle: 'tremolo',
  bossRiff: 'cathedral_power',
  bossBass: 'walking_drive',
  echoWet: 0.34,
  masterGain: 0.85,
  // 8-bar Gothic Organ Theme
  sectionA: [
    { chord: [0, 'min'], lead: [[0, 12, 4, 0.94], [4, 15, 2, 0.92], [6, 14, 2, 0.88], [8, 12, 4, 0.94], [12, 11, 4, 0.88]] },
    { chord: [5, 'min'], lead: [[0, 12, 4, 0.94], [4, 17, 4, 1.0], [8, 16, 4, 0.96], [12, 14, 4, 0.92]] },
    { chord: [8, 'maj'], lead: [[0, 15, 6, 1.0], [6, 19, 2, 0.96], [8, 18, 4, 0.98], [12, 15, 4, 0.94]] },
    { chord: [7, 'dom7'], lead: [[0, 14, 6, 0.98], [6, 11, 2, 0.88], [8, 14, 4, 0.96], [12, 18, 4, 1.04]] },
    {
      chord: [0, 'min'],
      lead: [[0, 19, 4, 1.04], [4, 15, 4, 0.98], [8, 14, 4, 0.96], [12, 12, 4, 0.94]],
      counter: [[0, 0, 8, 0.44], [8, 7, 8, 0.46]],
    },
    {
      chord: [5, 'min'],
      lead: [[0, 17, 6, 1.02], [6, 15, 2, 0.92], [8, 12, 4, 0.96], [12, 16, 4, 1.0]],
      counter: [[0, 5, 8, 0.44]],
    },
    {
      chord: [8, 'maj7'],
      lead: [[0, 19, 4, 1.04], [4, 18, 4, 1.0], [8, 15, 4, 0.96], [12, 12, 4, 0.92]],
      counter: [[0, 8, 8, 0.46]],
    },
    {
      chord: [7, 'dom7'],
      lead: [[0, 18, 4, 1.04], [4, 14, 4, 0.96], [8, 11, 4, 0.94], [12, 18, 4, 1.06]],
    },
  ],
  // 4-bar Noble Pre-Chorus
  sectionB: [
    { chord: [5, 'min7'], lead: [[0, 12, 4, 0.96], [4, 15, 4, 1.0], [8, 17, 8, 1.06]] },
    { chord: [0, 'min'], lead: [[0, 15, 4, 0.98], [4, 19, 4, 1.04], [8, 19, 8, 1.02]] },
    { chord: [8, 'maj'], lead: [[0, 15, 4, 1.0], [4, 19, 4, 1.06], [8, 22, 8, 1.1]] },
    { chord: [7, 'dom7'], lead: [[0, 18, 4, 1.04], [4, 14, 4, 1.0], [8, 14, 8, 1.02]] },
  ],
  // 8-bar Regal Cathedral Chorus
  sectionC: [
    {
      chord: [3, 'maj'], // D
      lead: [[0, 15, 6, 1.06], [6, 17, 2, 0.98], [8, 19, 4, 1.08], [12, 15, 4, 1.0]],
      counter: [[0, 3, 8, 0.54], [8, 10, 8, 0.54]],
    },
    {
      chord: [-2, 'maj'], // A
      lead: [[0, 14, 6, 1.04], [6, 12, 2, 0.94], [8, 10, 4, 0.96], [12, 14, 4, 1.02]],
      counter: [[0, -2, 8, 0.52], [8, 5, 8, 0.54]],
    },
    {
      chord: [8, 'maj'], // G
      lead: [[0, 12, 4, 1.0], [4, 15, 4, 1.04], [8, 19, 8, 1.1]],
      counter: [[0, 8, 8, 0.54], [8, 12, 8, 0.56]],
    },
    {
      chord: [7, 'pow'], // F#
      lead: [[0, 19, 4, 1.06], [4, 14, 4, 1.0], [8, 11, 4, 0.96], [12, 19, 4, 1.08]],
      counter: [[0, 7, 8, 0.56], [8, 14, 8, 0.58]],
    },
    {
      chord: [3, 'maj'], // D soar!
      lead: [[0, 22, 6, 1.1], [6, 19, 2, 1.0], [8, 17, 4, 1.04], [12, 15, 4, 1.0]],
      counter: [[0, 10, 8, 0.56], [8, 7, 8, 0.54]],
    },
    {
      chord: [5, 'min'], // Em
      lead: [[0, 19, 4, 1.08], [4, 17, 4, 1.04], [8, 12, 4, 0.98], [12, 16, 4, 1.04]],
      counter: [[0, 5, 8, 0.54], [8, 12, 8, 0.56]],
    },
    {
      chord: [8, 'maj'], // G
      lead: [[0, 19, 6, 1.08], [6, 18, 2, 1.0], [8, 15, 8, 1.02]],
      counter: [[0, 12, 8, 0.56], [8, 8, 8, 0.54]],
    },
    {
      chord: [7, 'dom7'], // F#7
      lead: [[0, 18, 4, 1.06], [4, 14, 4, 1.0], [8, 14, 4, 1.0], [12, 11, 4, 0.96]],
      counter: [[0, 7, 8, 0.58], [8, 11, 8, 0.58]],
    },
  ],
  // 8-bar Solemn Sanctuary Bridge
  sectionD: [
    { chord: [5, 'min7'], lead: [[0, 12, 8, 0.86], [8, 15, 8, 0.9]] },
    { chord: [0, 'min'], lead: [[0, 15, 6, 0.9], [8, 12, 8, 0.88]] },
    { chord: [8, 'maj7'], lead: [[0, 15, 6, 0.92], [8, 19, 8, 0.96]] },
    { chord: [7, 'sus4'], lead: [[0, 14, 8, 0.92], [8, 18, 8, 0.96]] },
    { chord: [5, 'min7'], lead: [[0, 16, 4, 0.94], [4, 12, 4, 0.9], [8, 17, 8, 1.0]] },
    { chord: [0, 'min'], lead: [[0, 19, 4, 1.0], [4, 15, 4, 0.94], [8, 14, 8, 0.96]] },
    { chord: [8, 'maj'], lead: [[0, 15, 4, 0.98], [4, 19, 4, 1.04], [8, 22, 8, 1.08]] },
    { chord: [7, 'dom7'], lead: [[0, 18, 4, 1.04], [4, 14, 4, 1.0], [8, 18, 8, 1.08]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'flute', guitarStyle: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'organ_lead' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'brass' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass', drumStyle: 'rock' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'bell_lead' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'flute', drumStyle: 'cathedral', bassStyle: 'pedal_float', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'organ_lead', drumStyle: 'final_boss' },
  ],
};
