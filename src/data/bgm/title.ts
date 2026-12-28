import { BgmTrack } from './types';

// ── Title Screen: Heroic Digital Overture (KEPT INTACT — player favorite!) ─
export const TITLE_TRACK: BgmTrack = {
  id: 'title',
  title: 'Digital Horizon',
  rootMidi: 62, // D4
  bpm: 120,
  leadVoice: 'brass',
  bassStyle: 'driving_8',
  arpPattern: 'sparkle',
  arpWave: 'triangle',
  drumStyle: 'adventure',
  padStyle: 'swell',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'gallop',
  bossBass: 'gallop',
  echoWet: 0.3,
  masterGain: 0.88,
  sectionA: [
    {
      chord: [0, 'min'],
      lead: [[0, 0, 4, 0.95], [4, 7, 4, 1], [8, 10, 3, 0.95], [11, 9, 1, 0.7], [12, 7, 4, 0.9]],
    },
    {
      chord: [-4, 'maj'], // Bb
      lead: [[0, 5, 4, 0.95], [4, 7, 2, 0.85], [6, 8, 2, 0.9], [8, 10, 6, 1.05], [14, 7, 2, 0.8]],
    },
    {
      chord: [3, 'maj'], // F
      lead: [[0, 12, 6, 1.05], [6, 10, 2, 0.85], [8, 7, 4, 0.95], [12, 5, 2, 0.85], [14, 7, 2, 0.9]],
    },
    {
      chord: [-2, 'maj'], // C -> lift back
      lead: [[0, 10, 4, 1], [4, 9, 2, 0.85], [6, 7, 2, 0.85], [8, 5, 3, 0.9], [11, 7, 1, 0.75], [12, 9, 4, 1]],
    },
  ],
  sectionB: [
    {
      chord: [3, 'maj'], // F heroic lift
      lead: [[0, 12, 4, 1.05], [4, 15, 2, 1], [6, 14, 2, 0.95], [8, 12, 4, 1], [12, 10, 4, 0.9]],
      counter: [[0, 3, 8, 0.55], [8, 7, 8, 0.55]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 10, 4, 1], [4, 12, 4, 1], [8, 14, 6, 1.08], [14, 12, 2, 0.85]],
      counter: [[0, -2, 8, 0.55], [8, 5, 8, 0.55]],
    },
    {
      chord: [-4, 'maj'], // Bb
      lead: [[0, 8, 3, 0.95], [3, 10, 3, 0.95], [6, 12, 4, 1.05], [10, 10, 2, 0.85], [12, 8, 4, 0.9]],
      counter: [[0, -4, 8, 0.55], [8, 0, 8, 0.55]],
    },
    {
      chord: [-5, 'dom7'], // A7 pull to D minor
      lead: [[0, 7, 4, 0.95], [4, 4, 4, 0.9], [8, 7, 3, 0.95], [11, 9, 1, 0.8], [12, 13, 4, 1.05]],
      counter: [[0, 4, 8, 0.55], [8, 7, 8, 0.6]],
    },
  ],
  sectionC: [
    {
      chord: [-7, 'min7'], // Gm7 wistful bridge
      lead: [[0, 5, 6, 0.88], [6, 8, 2, 0.82], [8, 10, 6, 0.92]],
    },
    {
      chord: [3, 'maj7'], // Fmaj7
      lead: [[0, 12, 4, 0.9], [4, 7, 4, 0.84], [8, 10, 8, 0.92]],
    },
    {
      chord: [-4, 'maj7'], // Bbmaj7
      lead: [[0, 10, 4, 0.9], [4, 8, 4, 0.85], [8, 7, 4, 0.86], [12, 5, 4, 0.82]],
    },
    {
      chord: [-2, 'sus4'], // Csus4 -> resolve
      lead: [[0, 5, 4, 0.88], [4, 7, 4, 0.9], [8, 10, 4, 0.94], [12, 12, 4, 0.96]],
    },
  ],
  sectionD: [
    {
      chord: [0, 'min'], // Dm soaring return
      lead: [[0, 12, 3, 1.05], [3, 14, 1, 0.82], [4, 15, 4, 1.08], [8, 14, 4, 1], [12, 12, 4, 0.98]],
      counter: [[0, 0, 8, 0.62], [8, 7, 8, 0.62]],
    },
    {
      chord: [-4, 'maj'], // Bb
      lead: [[0, 10, 4, 1], [4, 12, 2, 0.94], [6, 14, 2, 0.98], [8, 15, 4, 1.08], [12, 12, 4, 0.95]],
      counter: [[0, -4, 8, 0.62], [8, 3, 8, 0.62]],
    },
    {
      chord: [3, 'maj'], // F
      lead: [[0, 17, 6, 1.12], [6, 15, 2, 0.95], [8, 12, 4, 1], [12, 10, 4, 0.94]],
      counter: [[0, 3, 8, 0.62], [8, 10, 8, 0.62]],
    },
    {
      chord: [-5, 'dom7'], // A7 grand turnaround
      lead: [[0, 12, 4, 1], [4, 10, 4, 0.94], [8, 9, 4, 0.96], [12, 7, 4, 0.92]],
      counter: [[0, 4, 8, 0.62], [8, 1, 8, 0.62]],
    },
  ],
  arrangement: [
    { section: 'A', energy: 'intro' },
    { section: 'A', energy: 'full' },
    { section: 'B', energy: 'full', leadVoice: 'flute' },
    { section: 'A', energy: 'verse', leadVoice: 'crystal' },
    { section: 'C', energy: 'breakdown', leadVoice: 'flute' },
    { section: 'C', transpose: 2, energy: 'build', leadVoice: 'brass' },
    { section: 'B', transpose: 2, energy: 'climax', leadVoice: 'brass' },
    { section: 'D', energy: 'full' },
  ],
};
