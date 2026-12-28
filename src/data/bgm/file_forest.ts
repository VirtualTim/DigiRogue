import { BgmTrack } from './types';

// ── 1. File Forest: Emerald Canopy (G Major / E Minor — breezy folk-rock adventure)
export const FILE_FOREST_TRACK: BgmTrack = {
  id: 'file_forest',
  title: 'Emerald Canopy',
  rootMidi: 67, // G4
  bpm: 128,
  swing: 0.03,
  leadVoice: 'flute',
  bassStyle: 'driving_8',
  arpPattern: 'updown',
  arpWave: 'triangle',
  drumStyle: 'adventure',
  padStyle: 'swell',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'gallop',
  bossBass: 'gallop',
  echoWet: 0.28,
  masterGain: 0.85,
  // 8-bar Verse (A1 question + A2 answer with higher lift & warm turnaround)
  sectionA: [
    {
      chord: [0, 'maj'], // G
      lead: [[0, 4, 3, 0.9], [3, 7, 1, 0.78], [4, 12, 4, 1.0], [8, 11, 4, 0.9], [12, 7, 4, 0.86]],
      counter: [[0, 0, 8, 0.34], [8, -5, 8, 0.32]],
    },
    {
      chord: [-3, 'min'], // Em
      lead: [[0, 7, 6, 0.94], [6, 4, 2, 0.82], [8, 9, 4, 0.92], [12, 7, 4, 0.86]],
      counter: [[0, -3, 8, 0.34], [8, 0, 8, 0.34]],
    },
    {
      chord: [5, 'maj'], // C
      lead: [[0, 5, 2, 0.88], [2, 9, 2, 0.92], [4, 12, 6, 1.0], [10, 9, 2, 0.84], [12, 7, 4, 0.88]],
      counter: [[0, 0, 8, 0.34], [8, 5, 8, 0.34]],
    },
    {
      chord: [7, 'sus4'], // Dsus4 -> breathe!
      lead: [[0, 7, 4, 0.92], [4, 9, 4, 0.88], [8, 12, 4, 0.96], [12, 11, 4, 0.9]],
    },
    // A2: answers bar 1-4 by leaping up to the high fifth & resolving cleanly
    {
      chord: [0, 'maj'], // G
      lead: [[0, 12, 3, 0.98], [3, 14, 1, 0.82], [4, 16, 4, 1.04], [8, 14, 2, 0.92], [10, 12, 2, 0.88], [12, 11, 4, 0.92]],
      counter: [[0, 4, 8, 0.38], [8, 7, 8, 0.38]],
    },
    {
      chord: [4, 'min'], // Bm (unexpected warm color!)
      lead: [[0, 11, 4, 0.94], [4, 14, 4, 0.98], [8, 11, 4, 0.92], [12, 7, 4, 0.86]],
      counter: [[0, 4, 8, 0.38], [8, 2, 8, 0.34]],
    },
    {
      chord: [5, 'maj7'], // Cmaj7
      lead: [[0, 9, 2, 0.9], [2, 12, 2, 0.94], [4, 16, 4, 1.02], [8, 14, 4, 0.94], [12, 12, 4, 0.92]],
      counter: [[0, 5, 8, 0.4], [8, 9, 8, 0.4]],
    },
    {
      chord: [7, 'maj'], // D -> push into pre-chorus
      lead: [[0, 14, 6, 1.02], [6, 12, 2, 0.88], [8, 11, 4, 0.94], [12, 9, 2, 0.86], [14, 11, 2, 0.94]],
    },
  ],
  // 4-bar Pre-Chorus (climbing Em -> C -> Am -> D7)
  sectionB: [
    {
      chord: [-3, 'min7'], // Em7
      lead: [[0, 7, 4, 0.92], [4, 11, 4, 0.96], [8, 12, 6, 1.0], [14, 11, 2, 0.86]],
      counter: [[0, 0, 8, 0.42], [8, 4, 8, 0.42]],
    },
    {
      chord: [5, 'maj'], // C
      lead: [[0, 12, 4, 0.98], [4, 14, 4, 1.0], [8, 16, 6, 1.04], [14, 14, 2, 0.9]],
      counter: [[0, 5, 8, 0.44], [8, 9, 8, 0.44]],
    },
    {
      chord: [2, 'min7'], // Am7
      lead: [[0, 12, 4, 0.96], [4, 9, 2, 0.88], [6, 12, 2, 0.92], [8, 14, 4, 1.0], [12, 16, 4, 1.04]],
      counter: [[0, 2, 8, 0.44], [8, 5, 8, 0.46]],
    },
    {
      chord: [7, 'sus4'], // Dsus4 tension launch!
      lead: [[0, 14, 4, 1.0], [4, 12, 2, 0.92], [6, 14, 2, 0.96], [8, 17, 4, 1.06], [12, 14, 4, 1.02]],
      counter: [[0, 7, 4, 0.48], [4, 7, 4, 0.5], [8, 11, 8, 0.54]],
    },
  ],
  // 8-bar Chorus (big, singing, open-sky hook!)
  sectionC: [
    {
      chord: [0, 'maj'], // G
      lead: [[0, 16, 6, 1.08], [6, 14, 2, 0.92], [8, 12, 4, 1.0], [12, 11, 2, 0.9], [14, 12, 2, 0.96]],
      counter: [[0, 7, 6, 0.5], [8, 4, 8, 0.5]],
    },
    {
      chord: [7, 'maj'], // D
      lead: [[0, 14, 6, 1.06], [6, 11, 2, 0.92], [8, 7, 4, 0.94], [12, 11, 4, 1.0]],
      counter: [[0, 7, 8, 0.5], [8, 2, 8, 0.5]],
    },
    {
      chord: [-3, 'min'], // Em
      lead: [[0, 12, 4, 1.02], [4, 11, 2, 0.9], [6, 7, 2, 0.88], [8, 12, 4, 1.0], [12, 16, 4, 1.06]],
      counter: [[0, 4, 8, 0.5], [8, 7, 8, 0.52]],
    },
    {
      chord: [5, 'maj'], // C
      lead: [[0, 16, 4, 1.06], [4, 14, 4, 1.0], [8, 12, 6, 1.02]],
      counter: [[0, 9, 8, 0.52], [8, 5, 8, 0.48]],
    },
    // Chorus second half soars higher
    {
      chord: [0, 'maj'], // G
      lead: [[0, 19, 6, 1.1], [6, 16, 2, 0.96], [8, 14, 4, 1.02], [12, 16, 4, 1.04]],
      counter: [[0, 11, 8, 0.54], [8, 7, 8, 0.52]],
    },
    {
      chord: [4, 'min7'], // Bm7
      lead: [[0, 14, 4, 1.02], [4, 11, 4, 0.94], [8, 14, 4, 1.02], [12, 19, 4, 1.08]],
      counter: [[0, 7, 8, 0.52], [8, 11, 8, 0.54]],
    },
    {
      chord: [5, 'maj7'], // Cmaj7
      lead: [[0, 16, 6, 1.06], [6, 14, 2, 0.92], [8, 12, 4, 0.98], [12, 9, 4, 0.92]],
      counter: [[0, 9, 8, 0.52], [8, 5, 8, 0.5]],
    },
    {
      chord: [7, 'dom7'], // D7 radiant turnaround
      lead: [[0, 14, 4, 1.04], [4, 11, 4, 0.98], [8, 11, 4, 0.96], [12, 7, 4, 0.94]],
      counter: [[0, 7, 8, 0.52], [8, 2, 8, 0.5]],
    },
  ],
  // 8-bar Bridge (sunlit forest clearing in relative minor -> wistful lift)
  sectionD: [
    {
      chord: [2, 'min7'], // Am7
      lead: [[0, 9, 6, 0.86], [8, 12, 4, 0.9], [12, 14, 4, 0.92]],
    },
    {
      chord: [-3, 'min7'], // Em7
      lead: [[0, 11, 8, 0.88], [8, 7, 4, 0.82], [12, 4, 4, 0.8]],
    },
    {
      chord: [-2, 'maj7'], // Fmaj7 (magical borrowed bVII!)
      lead: [[0, 10, 6, 0.92], [6, 9, 2, 0.82], [8, 5, 4, 0.86], [12, 10, 4, 0.92]],
    },
    {
      chord: [5, 'maj7'], // Cmaj7
      lead: [[0, 12, 8, 0.94], [8, 16, 6, 0.98]],
    },
    {
      chord: [2, 'min7'], // Am7
      lead: [[0, 14, 4, 0.94], [4, 12, 4, 0.9], [8, 9, 4, 0.86], [12, 12, 4, 0.92]],
      counter: [[0, 2, 8, 0.4], [8, 5, 8, 0.42]],
    },
    {
      chord: [4, 'min7'], // Bm7
      lead: [[0, 14, 4, 0.96], [4, 16, 4, 1.0], [8, 14, 4, 0.94], [12, 11, 4, 0.9]],
      counter: [[0, 4, 8, 0.42], [8, 7, 8, 0.44]],
    },
    {
      chord: [-2, 'maj'], // F -> lift!
      lead: [[0, 10, 4, 0.96], [4, 14, 4, 1.0], [8, 17, 6, 1.04]],
      counter: [[0, -2, 8, 0.48], [8, 5, 8, 0.5]],
    },
    {
      chord: [7, 'sus4'], // Dsus4 dramatic return
      lead: [[0, 14, 4, 1.0], [4, 12, 4, 0.96], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
      counter: [[0, 7, 8, 0.52], [8, 11, 8, 0.56]],
    },
  ],
  // 4-bar Playful Whistle Outro/Turnaround
  sectionE: [
    {
      chord: [5, 'maj7'], // Cmaj7
      lead: [[0, 12, 2, 0.95], [2, 16, 2, 1.0], [4, 14, 4, 0.98], [8, 12, 4, 0.94], [12, 9, 4, 0.88]],
    },
    {
      chord: [7, 'maj'], // D
      lead: [[0, 11, 2, 0.94], [2, 14, 2, 0.98], [4, 16, 4, 1.02], [8, 14, 4, 0.96], [12, 11, 4, 0.9]],
    },
    {
      chord: [-3, 'min7'], // Em7
      lead: [[0, 12, 4, 0.96], [4, 7, 4, 0.9], [8, 9, 4, 0.92], [12, 11, 4, 0.94]],
    },
    {
      chord: [7, 'sus4'], // Dsus4 gentle reset
      lead: [[0, 7, 6, 0.92], [8, 9, 4, 0.9], [12, 11, 4, 0.92]],
    },
  ],
  arrangement: [
    { section: 'E', label: 'Intro', energy: 'intro', leadVoice: 'crystal', guitarStyle: 'arpeggio_clean' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'flute' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'flute' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'bell_lead', arpPattern: 'sparkle' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'crystal', drumStyle: 'ambient_pulse', bassStyle: 'pedal_float', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass' },
    { section: 'E', label: 'Outro', energy: 'verse', leadVoice: 'flute' },
  ],
};
