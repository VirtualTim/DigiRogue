import { BgmTrack } from './types';

// ── 10. Sky Archive: Cloud Archive (A Major — Soaring Ghibli Airship Theme)
export const SKY_ARCHIVE_TRACK: BgmTrack = {
  id: 'sky_archive',
  title: 'Cloud Archive',
  rootMidi: 69, // A4
  bpm: 132,
  swing: 0.04,
  leadVoice: 'flute',
  bassStyle: 'driving_8',
  arpPattern: 'sparkle',
  arpWave: 'triangle',
  drumStyle: 'adventure',
  padStyle: 'shimmer',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'gallop',
  bossBass: 'octave_drive',
  echoWet: 0.34,
  masterGain: 0.85,
  // 8-bar Aerial Soaring Verse
  sectionA: [
    { chord: [0, 'maj'], lead: [[0, 4, 3, 0.92], [3, 7, 1, 0.82], [4, 12, 6, 1.02], [10, 11, 2, 0.88], [12, 7, 4, 0.9]] },
    { chord: [7, 'maj'], lead: [[0, 11, 6, 0.98], [6, 7, 2, 0.84], [8, 4, 4, 0.86], [12, 11, 4, 0.96]] },
    { chord: [-3, 'min7'], lead: [[0, 9, 4, 0.94], [4, 12, 4, 0.98], [8, 16, 6, 1.04], [14, 14, 2, 0.9]] },
    { chord: [5, 'maj7'], lead: [[0, 14, 8, 1.04], [8, 9, 4, 0.92], [12, 12, 4, 0.96]] },
    {
      chord: [0, 'maj'],
      lead: [[0, 12, 4, 1.0], [4, 16, 4, 1.04], [8, 19, 4, 1.08], [12, 16, 4, 1.0]],
      counter: [[0, 4, 8, 0.42], [8, 7, 8, 0.44]],
    },
    {
      chord: [4, 'min7'], // C#m7
      lead: [[0, 16, 6, 1.04], [6, 14, 2, 0.92], [8, 11, 4, 0.94], [12, 14, 4, 1.0]],
      counter: [[0, 4, 8, 0.42]],
    },
    {
      chord: [5, 'maj7'], // Dmaj7
      lead: [[0, 17, 4, 1.06], [4, 14, 4, 0.98], [8, 12, 4, 0.96], [12, 9, 4, 0.92]],
      counter: [[0, 5, 8, 0.44]],
    },
    {
      chord: [7, 'sus4'], // Esus4 lift
      lead: [[0, 12, 4, 1.0], [4, 11, 4, 0.96], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
    },
  ],
  // 4-bar Cloud-Climb Pre-Chorus
  sectionB: [
    { chord: [2, 'min7'], lead: [[0, 11, 4, 0.96], [4, 14, 4, 1.0], [8, 16, 8, 1.06]] },
    { chord: [4, 'min7'], lead: [[0, 11, 4, 0.98], [4, 16, 4, 1.04], [8, 19, 8, 1.08]] },
    { chord: [5, 'maj7'], lead: [[0, 17, 4, 1.04], [4, 16, 4, 1.02], [8, 14, 8, 1.0]] },
    { chord: [7, 'sus4'], lead: [[0, 14, 4, 1.02], [4, 16, 4, 1.06], [8, 19, 8, 1.12]] },
  ],
  // 8-bar Golden Airship Chorus
  sectionC: [
    {
      chord: [5, 'maj7'], // Dmaj7
      lead: [[0, 16, 6, 1.08], [6, 14, 2, 0.94], [8, 12, 4, 1.0], [12, 14, 4, 1.04]],
      counter: [[0, 5, 8, 0.5], [8, 9, 8, 0.52]],
    },
    {
      chord: [7, 'maj'], // E
      lead: [[0, 16, 4, 1.08], [4, 19, 4, 1.12], [8, 16, 4, 1.04], [12, 11, 4, 0.96]],
      counter: [[0, 7, 8, 0.5], [8, 11, 8, 0.52]],
    },
    {
      chord: [-3, 'min7'], // F#m7
      lead: [[0, 16, 6, 1.08], [6, 12, 2, 0.94], [8, 9, 4, 0.96], [12, 12, 4, 1.0]],
      counter: [[0, 4, 8, 0.48], [8, 0, 8, 0.48]],
    },
    {
      chord: [4, 'min7'], // C#m7
      lead: [[0, 14, 4, 1.04], [4, 11, 4, 0.96], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
      counter: [[0, 4, 8, 0.5], [8, 7, 8, 0.52]],
    },
    {
      chord: [5, 'maj7'], // Dmaj7 higher!
      lead: [[0, 17, 6, 1.1], [6, 16, 2, 0.98], [8, 14, 4, 1.02], [12, 19, 4, 1.1]],
      counter: [[0, 9, 8, 0.52], [8, 5, 8, 0.5]],
    },
    {
      chord: [7, 'maj'], // E
      lead: [[0, 19, 6, 1.12], [6, 16, 2, 1.0], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
      counter: [[0, 11, 8, 0.54], [8, 7, 8, 0.52]],
    },
    {
      chord: [0, 'maj7'], // Amaj7
      lead: [[0, 19, 4, 1.1], [4, 16, 4, 1.04], [8, 12, 4, 0.98], [12, 16, 4, 1.04]],
      counter: [[0, 4, 8, 0.5], [8, 7, 8, 0.5]],
    },
    {
      chord: [7, 'sus4'], // Esus4 open sky
      lead: [[0, 14, 4, 1.04], [4, 12, 4, 0.98], [8, 14, 4, 1.04], [12, 16, 4, 1.08]],
      counter: [[0, 7, 8, 0.52], [8, 11, 8, 0.54]],
    },
  ],
  // 8-bar Weightless Cloud-Sea Bridge
  sectionD: [
    { chord: [-3, 'min7'], lead: [[0, 9, 8, 0.86], [8, 12, 8, 0.92]] },
    { chord: [5, 'maj7'], lead: [[0, 14, 8, 0.9], [8, 12, 8, 0.88]] },
    { chord: [2, 'min7'], lead: [[0, 11, 8, 0.88], [8, 16, 8, 0.96]] },
    { chord: [7, 'sus4'], lead: [[0, 12, 8, 0.92], [8, 14, 8, 0.96]] },
    { chord: [-2, 'maj7'], lead: [[0, 12, 6, 0.94], [8, 17, 8, 0.98]] }, // Gmaj7 borrowed sunbeam!
    { chord: [5, 'maj7'], lead: [[0, 14, 6, 0.96], [8, 17, 8, 1.02]] },
    { chord: [2, 'min7'], lead: [[0, 14, 4, 0.96], [4, 16, 4, 1.0], [8, 19, 8, 1.06]] },
    { chord: [7, 'maj'], lead: [[0, 16, 4, 1.02], [4, 14, 4, 0.98], [8, 16, 8, 1.06]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'crystal' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'flute' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'crystal' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'bell_lead' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'flute', drumStyle: 'ambient_pulse', bassStyle: 'pedal_float', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass' },
  ],
};
