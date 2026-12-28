import { BgmTrack } from './types';

// ── 4. Frost Server: Cryo Mainframe (F# Minor — Cold Dream-Pop / Post-Punk Ice)
export const FROST_SERVER_TRACK: BgmTrack = {
  id: 'frost_server',
  title: 'Cryo Mainframe',
  rootMidi: 66, // F#4
  bpm: 118,
  leadVoice: 'crystal',
  bassStyle: 'pulse_sub',
  arpPattern: 'sparkle',
  arpWave: 'sine',
  drumStyle: 'ambient_pulse',
  padStyle: 'shimmer',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'tremolo_wall',
  bossBass: 'octave_drive',
  echoWet: 0.36,
  masterGain: 0.86,
  // 8-bar Crystalline Verse
  sectionA: [
    { chord: [0, 'min7'], lead: [[0, 12, 6, 0.88], [6, 10, 2, 0.78], [8, 7, 4, 0.84], [12, 10, 4, 0.88]] },
    { chord: [8, 'maj7'], lead: [[0, 12, 8, 0.92], [8, 15, 4, 0.94], [12, 15, 4, 0.88]] },
    { chord: [5, 'min7'], lead: [[0, 12, 4, 0.9], [4, 8, 4, 0.84], [8, 14, 6, 0.96]] },
    { chord: [7, 'min7'], lead: [[0, 10, 8, 0.9], [8, 7, 4, 0.84], [12, 10, 4, 0.88]] },
    {
      chord: [0, 'min7'],
      lead: [[0, 15, 6, 0.96], [6, 12, 2, 0.84], [8, 10, 4, 0.88], [12, 12, 4, 0.92]],
      counter: [[0, 0, 8, 0.36], [8, 3, 8, 0.36]],
    },
    {
      chord: [8, 'maj7'],
      lead: [[0, 15, 6, 0.96], [6, 12, 2, 0.84], [8, 15, 4, 0.94], [12, 18, 4, 0.98]],
      counter: [[0, 8, 8, 0.38]],
    },
    {
      chord: [5, 'min7'],
      lead: [[0, 17, 4, 1.0], [4, 14, 4, 0.92], [8, 12, 4, 0.9], [12, 8, 4, 0.86]],
      counter: [[0, 5, 8, 0.38]],
    },
    {
      chord: [7, 'sus4'],
      lead: [[0, 12, 6, 0.96], [6, 14, 2, 0.9], [8, 11, 8, 0.92]],
    },
  ],
  // 4-bar Floating Pre-Chorus
  sectionB: [
    { chord: [3, 'maj7'], lead: [[0, 15, 4, 0.96], [4, 14, 4, 0.92], [8, 12, 8, 0.96]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 4, 0.98], [4, 17, 4, 1.0], [8, 19, 8, 1.04]] },
    { chord: [5, 'min7'], lead: [[0, 17, 4, 1.02], [4, 14, 4, 0.96], [8, 12, 8, 0.94]] },
    { chord: [7, 'dom7'], lead: [[0, 14, 4, 1.0], [4, 16, 4, 1.04], [8, 19, 8, 1.06]] },
  ],
  // 8-bar Aurora Chorus (soaring luminous A -> E -> F#m -> D!)
  sectionC: [
    {
      chord: [3, 'maj'], // A
      lead: [[0, 15, 6, 1.04], [6, 12, 2, 0.9], [8, 15, 4, 1.0], [12, 19, 4, 1.06]],
      counter: [[0, 7, 8, 0.48], [8, 10, 8, 0.48]],
    },
    {
      chord: [-2, 'maj'], // E
      lead: [[0, 17, 6, 1.04], [6, 14, 2, 0.92], [8, 10, 4, 0.94], [12, 14, 4, 1.0]],
      counter: [[0, 5, 8, 0.46], [8, 2, 8, 0.46]],
    },
    {
      chord: [0, 'min7'], // F#m7
      lead: [[0, 12, 4, 0.98], [4, 15, 4, 1.02], [8, 19, 6, 1.06]],
      counter: [[0, 0, 8, 0.46], [8, 7, 8, 0.48]],
    },
    {
      chord: [8, 'maj7'], // Dmaj7
      lead: [[0, 15, 6, 1.02], [6, 12, 2, 0.9], [8, 15, 4, 1.0], [12, 18, 4, 1.04]],
      counter: [[0, 8, 8, 0.48], [8, 12, 8, 0.48]],
    },
    {
      chord: [3, 'maj'], // A
      lead: [[0, 22, 6, 1.08], [6, 19, 2, 0.96], [8, 15, 4, 1.0], [12, 12, 4, 0.96]],
      counter: [[0, 10, 8, 0.5], [8, 7, 8, 0.48]],
    },
    {
      chord: [5, 'min7'], // Bm7
      lead: [[0, 17, 4, 1.04], [4, 14, 4, 0.98], [8, 17, 4, 1.04], [12, 19, 4, 1.06]],
      counter: [[0, 5, 8, 0.48], [8, 8, 8, 0.5]],
    },
    {
      chord: [8, 'maj7'], // Dmaj7
      lead: [[0, 18, 6, 1.06], [6, 15, 2, 0.94], [8, 12, 8, 0.96]],
      counter: [[0, 12, 8, 0.5], [8, 8, 8, 0.48]],
    },
    {
      chord: [7, 'dom7'], // C#7
      lead: [[0, 16, 4, 1.04], [4, 14, 4, 0.98], [8, 11, 8, 0.96]],
      counter: [[0, 7, 8, 0.5], [8, 11, 8, 0.5]],
    },
  ],
  // 8-bar Deep-Freeze Glass Bridge
  sectionD: [
    { chord: [8, 'maj7'], lead: [[0, 12, 10, 0.84], [12, 15, 4, 0.86]] },
    { chord: [0, 'min7'], lead: [[0, 12, 12, 0.86]] },
    { chord: [5, 'min7'], lead: [[0, 14, 6, 0.88], [8, 12, 8, 0.86]] },
    { chord: [7, 'sus4'], lead: [[0, 12, 8, 0.9], [8, 11, 8, 0.88]] },
    { chord: [3, 'maj7'], lead: [[0, 15, 6, 0.92], [8, 19, 8, 0.96]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 6, 0.92], [8, 17, 8, 0.96]] },
    { chord: [5, 'min7'], lead: [[0, 14, 4, 0.94], [4, 12, 4, 0.92], [8, 17, 8, 1.0]] },
    { chord: [7, 'dom7'], lead: [[0, 16, 4, 0.98], [4, 14, 4, 0.96], [8, 11, 8, 0.96]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadMute: true },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'crystal' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'flute' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'bell_lead', drumStyle: 'cyber', bassStyle: 'octave_16' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'flute' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'crystal', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'crystal', drumStyle: 'cyber', bassStyle: 'octave_16' },
  ],
};
