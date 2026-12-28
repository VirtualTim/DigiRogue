import { BgmTrack, FUNK_SYNC_BASS } from './types';

// ── 2. Zero Plaza: Zero Plaza Stride (C Mixolydian — Post-Punk × Anime Cyber Hub)
export const ZERO_PLAZA_TRACK: BgmTrack = {
  id: 'zero_plaza',
  title: 'Zero Plaza Stride',
  rootMidi: 60, // C4
  bpm: 130,
  swing: 0.05,
  leadVoice: 'brass',
  bassStyle: 'sync_rock',
  arpPattern: 'broken',
  arpWave: 'triangle',
  drumStyle: 'rock',
  padStyle: 'swell',
  guitarStyle: 'post_punk',
  bossRiff: 'sync_drop',
  bossBass: 'sync_drop',
  echoWet: 0.28,
  masterGain: 0.85,
  // 8-bar Syncopated Verse (punchy FF6-style hook + breathing answer)
  sectionA: [
    {
      chord: [0, 'pow'], // C5
      bass: FUNK_SYNC_BASS,
      lead: [[0, 7, 2, 1.02], [2, 7, 1, 0.72], [3, 12, 3, 1.06], [8, 10, 2, 0.96], [10, 7, 2, 0.9], [12, 5, 4, 0.9]],
      counter: [[0, 0, 2, 0.52], [3, 7, 3, 0.48]],
    },
    {
      chord: [-2, 'maj'], // Bb
      bass: FUNK_SYNC_BASS,
      lead: [[0, 10, 2, 1.0], [2, 10, 1, 0.72], [3, 14, 3, 1.06], [8, 12, 4, 0.96], [12, 7, 4, 0.94]],
      counter: [[0, -2, 2, 0.52], [3, 5, 3, 0.48]],
    },
    {
      chord: [5, 'maj'], // F
      bass: FUNK_SYNC_BASS,
      lead: [[0, 9, 2, 0.96], [2, 12, 2, 1.0], [4, 14, 2, 1.04], [6, 12, 2, 0.92], [8, 9, 4, 0.92], [12, 7, 4, 0.94]],
      counter: [[0, 5, 4, 0.46], [8, 9, 4, 0.46]],
    },
    {
      chord: [7, 'sus4'], // Gsus4
      lead: [[0, 7, 2, 0.98], [2, 9, 1, 0.78], [3, 12, 5, 1.04], [10, 14, 2, 1.02], [12, 12, 4, 0.98]],
    },
    // A2: cooler lower-to-high climb with crisp rest
    {
      chord: [0, 'pow'], // C5
      bass: FUNK_SYNC_BASS,
      lead: [[0, 12, 2, 1.04], [2, 12, 1, 0.74], [3, 15, 3, 1.08], [8, 14, 2, 1.0], [10, 12, 2, 0.94], [12, 10, 4, 0.96]],
      counter: [[0, 0, 2, 0.54], [3, 7, 3, 0.5], [12, 3, 4, 0.5]],
    },
    {
      chord: [-4, 'maj'], // Ab heroic rock borrow!
      lead: [[0, 8, 2, 1.0], [2, 12, 2, 1.04], [4, 15, 4, 1.08], [8, 12, 4, 0.98], [12, 8, 4, 0.94]],
      counter: [[0, -4, 4, 0.54], [8, 3, 8, 0.54]],
    },
    {
      chord: [-2, 'maj'], // Bb
      lead: [[0, 10, 2, 1.02], [2, 14, 2, 1.06], [4, 17, 4, 1.1], [8, 14, 4, 1.0], [12, 10, 4, 0.96]],
      counter: [[0, -2, 4, 0.56], [8, 5, 8, 0.56]],
    },
    {
      chord: [7, 'dom7'], // G7 snappy stop
      lead: [[0, 14, 2, 1.04], [2, 11, 2, 0.96], [4, 7, 2, 0.94], [8, 11, 2, 1.0], [10, 14, 2, 1.06], [12, 11, 4, 1.02]],
      counter: [[0, 7, 4, 0.54], [8, 11, 4, 0.58]],
    },
  ],
  // 4-bar Pre-Chorus (bVI -> bVII -> I/III -> V climbing launch!)
  sectionB: [
    {
      chord: [-4, 'maj'], // Ab
      lead: [[0, 8, 4, 0.98], [4, 12, 4, 1.02], [8, 15, 8, 1.08]],
      counter: [[0, 0, 8, 0.48], [8, 3, 8, 0.5]],
    },
    {
      chord: [-2, 'maj'], // Bb
      lead: [[0, 10, 4, 1.0], [4, 14, 4, 1.04], [8, 17, 8, 1.1]],
      counter: [[0, 2, 8, 0.5], [8, 5, 8, 0.52]],
    },
    {
      chord: [4, 'min7'], // Em7
      lead: [[0, 16, 4, 1.06], [4, 14, 2, 0.96], [6, 11, 2, 0.94], [8, 11, 4, 0.96], [12, 11, 4, 1.02]],
      counter: [[0, 4, 8, 0.52], [8, 7, 8, 0.54]],
    },
    {
      chord: [7, 'sus4'], // Gsus4 anticipation!
      lead: [[0, 14, 2, 1.02], [2, 14, 1, 0.78], [4, 14, 2, 1.02], [6, 15, 2, 1.06], [8, 17, 4, 1.1], [12, 14, 4, 1.04]],
      counter: [[0, 7, 4, 0.58], [4, 7, 4, 0.6], [8, 12, 8, 0.64]],
    },
  ],
  // 8-bar Soaring Chorus (bright, open, iconic major melody)
  sectionC: [
    {
      chord: [0, 'maj'], // C
      lead: [[0, 16, 6, 1.1], [6, 14, 2, 0.94], [8, 12, 4, 1.0], [12, 7, 4, 0.94]],
      counter: [[0, 7, 8, 0.52], [8, 4, 8, 0.5]],
    },
    {
      chord: [7, 'maj'], // G
      lead: [[0, 14, 6, 1.08], [6, 11, 2, 0.94], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
      counter: [[0, 7, 8, 0.52], [8, 11, 8, 0.52]],
    },
    {
      chord: [9, 'min7'], // Am7
      lead: [[0, 16, 4, 1.08], [4, 12, 4, 0.98], [8, 14, 2, 0.96], [10, 12, 2, 0.92], [12, 9, 4, 0.94]],
      counter: [[0, 4, 8, 0.5], [8, 0, 8, 0.48]],
    },
    {
      chord: [5, 'maj7'], // Fmaj7
      lead: [[0, 12, 6, 1.04], [6, 9, 2, 0.9], [8, 12, 4, 1.0], [12, 14, 4, 1.04]],
      counter: [[0, 5, 8, 0.5], [8, 9, 8, 0.52]],
    },
    // Second half opens up even wider
    {
      chord: [0, 'maj'], // C
      lead: [[0, 19, 6, 1.12], [6, 16, 2, 0.98], [8, 14, 4, 1.02], [12, 16, 4, 1.06]],
      counter: [[0, 12, 8, 0.54], [8, 7, 8, 0.52]],
    },
    {
      chord: [4, 'min7'], // Em7
      lead: [[0, 14, 4, 1.04], [4, 11, 4, 0.96], [8, 14, 4, 1.04], [12, 19, 4, 1.1]],
      counter: [[0, 7, 8, 0.52], [8, 11, 8, 0.54]],
    },
    {
      chord: [5, 'maj7'], // Fmaj7
      lead: [[0, 17, 4, 1.08], [4, 16, 4, 1.04], [8, 12, 4, 0.98], [12, 9, 4, 0.94]],
      counter: [[0, 9, 8, 0.52], [8, 5, 8, 0.5]],
    },
    {
      chord: [7, 'dom7'], // G7 snappy turnaround
      lead: [[0, 14, 2, 1.04], [2, 12, 2, 0.98], [4, 11, 2, 0.96], [6, 14, 2, 1.02], [8, 11, 4, 1.02], [12, 7, 4, 0.96]],
      counter: [[0, 7, 8, 0.54], [8, 2, 8, 0.52]],
    },
  ],
  // 8-bar Laid-Back Plaza Bridge (cool jazz-pop Dm7 -> Em7 -> Fmaj7 -> G11)
  sectionD: [
    {
      chord: [2, 'min7'], // Dm7
      lead: [[0, 9, 6, 0.88], [8, 12, 4, 0.92], [12, 9, 4, 0.86]],
    },
    {
      chord: [4, 'min7'], // Em7
      lead: [[0, 7, 6, 0.88], [8, 11, 4, 0.92], [12, 11, 4, 0.9]],
    },
    {
      chord: [5, 'maj7'], // Fmaj7
      lead: [[0, 14, 6, 0.94], [8, 12, 4, 0.9], [12, 9, 4, 0.86]],
    },
    {
      chord: [7, 'sus4'], // Gsus4
      lead: [[0, 10, 8, 0.92], [8, 12, 8, 0.96]],
    },
    {
      chord: [-4, 'maj7'], // Abmaj7 neon skyline shimmer!
      lead: [[0, 12, 4, 0.94], [4, 15, 4, 0.98], [8, 15, 4, 0.94], [12, 8, 4, 0.9]],
    },
    {
      chord: [-2, 'maj'], // Bb
      lead: [[0, 10, 4, 0.94], [4, 14, 4, 0.98], [8, 17, 6, 1.04]],
    },
    {
      chord: [2, 'min7'], // Dm7
      lead: [[0, 14, 4, 0.96], [4, 12, 4, 0.92], [8, 9, 4, 0.9], [12, 12, 4, 0.94]],
    },
    {
      chord: [7, 'dom7'], // G7 build back!
      lead: [[0, 11, 4, 0.98], [4, 14, 4, 1.02], [8, 16, 4, 1.06], [12, 14, 4, 1.04]],
    },
  ],
  // 4-bar Bass/Guitar Vamp Intro
  sectionE: [
    { chord: [0, 'pow'], bass: FUNK_SYNC_BASS, lead: [[0, 7, 2, 0.9], [3, 12, 5, 0.96], [12, 10, 4, 0.88]] },
    { chord: [-2, 'maj'], bass: FUNK_SYNC_BASS, lead: [[0, 10, 2, 0.92], [3, 14, 5, 0.98], [12, 12, 4, 0.9]] },
    { chord: [5, 'maj'], bass: FUNK_SYNC_BASS, lead: [[0, 9, 4, 0.92], [4, 12, 4, 0.96], [8, 14, 8, 1.0]] },
    { chord: [7, 'sus4'], lead: [[0, 12, 4, 0.96], [4, 14, 4, 0.98], [8, 12, 4, 0.94], [12, 7, 4, 0.9]] },
  ],
  arrangement: [
    { section: 'E', label: 'Intro', energy: 'intro', leadMute: true },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'crystal' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'brass' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'bell_lead', arpPattern: 'sparkle' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'flute', drumStyle: 'cyber', bassStyle: 'pedal_float', guitarStyle: 'arpeggio_clean' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero' },
    { section: 'E', label: 'Outro', energy: 'verse', leadVoice: 'crystal' },
  ],
};
