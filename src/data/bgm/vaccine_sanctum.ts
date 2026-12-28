import { BgmTrack } from './types';

// ── 12. Vaccine Sanctum: Sanctum Aegis (E Major — Sacred Symphonic Power Anthem)
export const VACCINE_SANCTUM_TRACK: BgmTrack = {
  id: 'vaccine_sanctum',
  title: 'Sanctum Aegis',
  rootMidi: 64, // E4
  bpm: 126,
  leadVoice: 'brass',
  bassStyle: 'driving_8',
  arpPattern: 'sparkle',
  arpWave: 'triangle',
  drumStyle: 'cathedral',
  padStyle: 'choir',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'cathedral_power',
  bossBass: 'walking_drive',
  echoWet: 0.34,
  masterGain: 0.86,
  // 8-bar Sacred Hymn Verse
  sectionA: [
    { chord: [0, 'maj'], lead: [[0, 4, 4, 0.94], [4, 7, 2, 0.9], [6, 12, 2, 0.98], [8, 11, 4, 0.96], [12, 7, 4, 0.9]] },
    { chord: [-3, 'min7'], lead: [[0, 9, 6, 0.96], [6, 12, 2, 0.98], [8, 11, 4, 0.94], [12, 4, 4, 0.88]] },
    { chord: [5, 'maj7'], lead: [[0, 12, 4, 1.0], [4, 16, 4, 1.04], [8, 12, 4, 0.96], [12, 9, 4, 0.9]] },
    { chord: [7, 'sus4'], lead: [[0, 12, 6, 1.0], [6, 11, 2, 0.92], [8, 7, 8, 0.94]] },
    {
      chord: [0, 'maj'],
      lead: [[0, 12, 4, 1.02], [4, 16, 4, 1.06], [8, 19, 4, 1.1], [12, 16, 4, 1.02]],
      counter: [[0, 0, 8, 0.5], [8, 7, 8, 0.5]],
    },
    {
      chord: [4, 'min7'], // G#m7
      lead: [[0, 15, 6, 1.04], [6, 11, 2, 0.94], [8, 11, 4, 0.96], [12, 15, 4, 1.02]],
      counter: [[0, 4, 8, 0.5]],
    },
    {
      chord: [5, 'maj7'], // Amaj7
      lead: [[0, 17, 4, 1.06], [4, 16, 4, 1.02], [8, 12, 4, 0.98], [12, 9, 4, 0.94]],
      counter: [[0, 5, 8, 0.52]],
    },
    {
      chord: [7, 'maj'], // B
      lead: [[0, 14, 4, 1.04], [4, 14, 4, 1.06], [8, 19, 8, 1.1]],
      counter: [[0, 7, 8, 0.54], [8, 11, 8, 0.56]],
    },
  ],
  // 4-bar Choir Ascent Pre-Chorus
  sectionB: [
    { chord: [-3, 'min7'], lead: [[0, 12, 4, 0.98], [4, 14, 4, 1.02], [8, 16, 8, 1.06]] },
    { chord: [4, 'min7'], lead: [[0, 15, 4, 1.0], [4, 16, 4, 1.04], [8, 19, 8, 1.08]] },
    { chord: [5, 'maj7'], lead: [[0, 17, 4, 1.04], [4, 16, 4, 1.02], [8, 12, 8, 1.0]] },
    { chord: [7, 'sus4'], lead: [[0, 14, 4, 1.04], [4, 16, 4, 1.08], [8, 19, 8, 1.12]] },
  ],
  // 8-bar Radiant Sanctum Chorus
  sectionC: [
    {
      chord: [0, 'maj'], // E
      lead: [[0, 16, 6, 1.1], [6, 16, 2, 1.0], [8, 12, 4, 1.02], [12, 16, 4, 1.08]],
      counter: [[0, 0, 8, 0.56], [8, 7, 8, 0.58]],
    },
    {
      chord: [7, 'maj'], // B
      lead: [[0, 14, 6, 1.08], [6, 14, 2, 0.98], [8, 11, 4, 0.98], [12, 14, 4, 1.06]],
      counter: [[0, 7, 8, 0.56], [8, 11, 8, 0.58]],
    },
    {
      chord: [-3, 'min'], // C#m
      lead: [[0, 16, 4, 1.08], [4, 12, 4, 1.0], [8, 16, 4, 1.08], [12, 19, 4, 1.12]],
      counter: [[0, -3, 8, 0.56], [8, 4, 8, 0.58]],
    },
    {
      chord: [5, 'maj7'], // Amaj7
      lead: [[0, 17, 6, 1.1], [6, 16, 2, 1.0], [8, 12, 8, 1.02]],
      counter: [[0, 5, 8, 0.56], [8, 9, 8, 0.58]],
    },
    {
      chord: [0, 'maj'], // E soar!
      lead: [[0, 19, 6, 1.12], [6, 16, 2, 1.0], [8, 16, 4, 1.04], [12, 19, 4, 1.1]],
      counter: [[0, 7, 8, 0.58], [8, 12, 8, 0.6]],
    },
    {
      chord: [4, 'min'], // G#m
      lead: [[0, 19, 4, 1.12], [4, 15, 4, 1.04], [8, 11, 4, 1.0], [12, 15, 4, 1.06]],
      counter: [[0, 4, 8, 0.56], [8, 11, 8, 0.58]],
    },
    {
      chord: [5, 'maj'], // A
      lead: [[0, 17, 6, 1.1], [6, 14, 2, 0.98], [8, 12, 4, 1.0], [12, 14, 4, 1.04]],
      counter: [[0, 9, 8, 0.58], [8, 5, 8, 0.56]],
    },
    {
      chord: [7, 'maj'], // B
      lead: [[0, 14, 4, 1.08], [4, 14, 4, 1.02], [8, 14, 4, 1.06], [12, 19, 4, 1.12]],
      counter: [[0, 7, 8, 0.6], [8, 11, 8, 0.62]],
    },
  ],
  // 8-bar Quiet Organ/Flute Sanctuary Bridge
  sectionD: [
    { chord: [-3, 'min7'], lead: [[0, 12, 8, 0.88], [8, 11, 8, 0.86]] },
    { chord: [5, 'maj7'], lead: [[0, 9, 8, 0.88], [8, 12, 8, 0.92]] },
    { chord: [4, 'min7'], lead: [[0, 11, 6, 0.9], [8, 15, 8, 0.96]] },
    { chord: [7, 'sus4'], lead: [[0, 12, 8, 0.94], [8, 14, 8, 0.98]] },
    { chord: [-2, 'maj7'], lead: [[0, 10, 6, 0.94], [8, 14, 8, 1.0]] }, // Dmaj7 luminous lift!
    { chord: [5, 'maj7'], lead: [[0, 12, 6, 0.96], [8, 16, 8, 1.02]] },
    { chord: [4, 'min7'], lead: [[0, 15, 4, 1.0], [4, 16, 4, 1.04], [8, 19, 8, 1.08]] },
    { chord: [7, 'maj'], lead: [[0, 14, 4, 1.04], [4, 14, 4, 1.0], [8, 19, 8, 1.1]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'flute', guitarStyle: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'bell_lead' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass', drumStyle: 'rock' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'flute' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'crystal', drumStyle: 'cathedral', bassStyle: 'pedal_float', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass', drumStyle: 'final_boss' },
  ],
};
