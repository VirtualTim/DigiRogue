import { BgmTrack } from './types';

// ── 11. Deep Net Sea: Abyssal Current (D Minor — Liquid Bioluminescent Post-Punk)
export const DEEP_NET_SEA_TRACK: BgmTrack = {
  id: 'deep_net_sea',
  title: 'Abyssal Current',
  rootMidi: 62, // D4
  bpm: 108,
  leadVoice: 'crystal',
  bassStyle: 'pedal_float',
  arpPattern: 'broken',
  arpWave: 'sine',
  drumStyle: 'ambient_pulse',
  padStyle: 'swell',
  guitarStyle: 'arpeggio_clean',
  bossRiff: 'tremolo_wall',
  bossBass: 'pedal_8',
  echoWet: 0.38,
  masterGain: 0.88,
  // 8-bar Underwater Liquid Verse
  sectionA: [
    { chord: [0, 'min7'], lead: [[0, 7, 8, 0.9], [8, 12, 4, 0.94], [12, 10, 4, 0.86]] },
    { chord: [-2, 'maj'], lead: [[0, 12, 6, 0.94], [8, 10, 4, 0.9], [12, 7, 4, 0.84]] },
    { chord: [-4, 'maj7'], lead: [[0, 8, 6, 0.9], [8, 15, 6, 0.96]] },
    { chord: [-5, 'min7'], lead: [[0, 7, 8, 0.88], [8, 12, 4, 0.92], [12, 9, 4, 0.86]] },
    {
      chord: [0, 'min7'],
      lead: [[0, 14, 6, 0.96], [8, 12, 4, 0.92], [12, 10, 4, 0.88]],
      counter: [[0, 0, 16, 0.36]],
    },
    {
      chord: [-2, 'maj'],
      lead: [[0, 12, 6, 0.96], [8, 14, 4, 0.96], [12, 10, 4, 0.9]],
      counter: [[0, -2, 16, 0.36]],
    },
    {
      chord: [-4, 'maj7'],
      lead: [[0, 15, 6, 0.98], [8, 12, 4, 0.92], [12, 8, 4, 0.88]],
      counter: [[0, -4, 16, 0.36]],
    },
    {
      chord: [-5, 'dom7'],
      lead: [[0, 14, 6, 0.98], [8, 11, 4, 0.92], [12, 7, 4, 0.86]],
    },
  ],
  // 4-bar Rising Current Pre-Chorus
  sectionB: [
    { chord: [5, 'min7'], lead: [[0, 10, 4, 0.94], [4, 14, 4, 0.98], [8, 15, 8, 1.02]] },
    { chord: [3, 'maj7'], lead: [[0, 12, 6, 0.98], [8, 15, 8, 1.02]] },
    { chord: [-4, 'maj7'], lead: [[0, 15, 4, 1.0], [4, 12, 4, 0.96], [8, 15, 8, 1.04]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 6, 1.0], [8, 16, 8, 1.04]] },
  ],
  // 8-bar Luminous Bioluminescent Chorus
  sectionC: [
    {
      chord: [3, 'maj7'], // Fmaj7
      lead: [[0, 12, 6, 1.04], [6, 15, 2, 0.98], [8, 14, 4, 1.0], [12, 10, 4, 0.94]],
      counter: [[0, 3, 8, 0.46], [8, 7, 8, 0.46]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 14, 8, 1.04], [8, 10, 4, 0.96], [12, 12, 4, 0.98]],
      counter: [[0, -2, 8, 0.46], [8, 5, 8, 0.46]],
    },
    {
      chord: [5, 'min7'], // Gm7
      lead: [[0, 15, 6, 1.06], [6, 14, 2, 0.94], [8, 10, 8, 0.96]],
      counter: [[0, 5, 8, 0.48], [8, 8, 8, 0.48]],
    },
    {
      chord: [-4, 'maj7'], // Bbmaj7
      lead: [[0, 15, 6, 1.04], [8, 12, 4, 0.96], [12, 8, 4, 0.9]],
      counter: [[0, -4, 8, 0.46], [8, 3, 8, 0.46]],
    },
    {
      chord: [3, 'maj7'], // Fmaj7
      lead: [[0, 19, 6, 1.08], [6, 15, 2, 0.98], [8, 12, 8, 1.0]],
      counter: [[0, 7, 8, 0.48], [8, 10, 8, 0.48]],
    },
    {
      chord: [-2, 'maj'], // C
      lead: [[0, 17, 6, 1.06], [6, 14, 2, 0.96], [8, 10, 8, 0.96]],
      counter: [[0, 5, 8, 0.48], [8, 10, 8, 0.48]],
    },
    {
      chord: [-4, 'maj7'], // Bbmaj7
      lead: [[0, 17, 6, 1.08], [6, 15, 2, 0.96], [8, 10, 8, 0.96]],
      counter: [[0, 3, 8, 0.48], [8, -4, 8, 0.46]],
    },
    {
      chord: [-5, 'dom7'], // A7 tide reset
      lead: [[0, 14, 6, 1.04], [8, 11, 4, 0.96], [12, 14, 4, 1.0]],
      counter: [[0, -5, 16, 0.5]],
    },
  ],
  // 8-bar Deep Trench Bridge
  sectionD: [
    { chord: [0, 'min7'], lead: [[0, 7, 12, 0.84]] },
    { chord: [-4, 'maj7'], lead: [[0, 8, 12, 0.86]] },
    { chord: [3, 'maj7'], lead: [[0, 12, 12, 0.88]] },
    { chord: [-5, 'min7'], lead: [[0, 9, 8, 0.86], [8, 7, 8, 0.82]] },
    { chord: [5, 'min7'], lead: [[0, 14, 8, 0.9], [8, 10, 8, 0.88]] },
    { chord: [-2, 'maj'], lead: [[0, 12, 8, 0.92], [8, 14, 8, 0.94]] },
    { chord: [-4, 'maj7'], lead: [[0, 15, 8, 0.96], [8, 12, 8, 0.92]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 8, 0.96], [8, 11, 8, 0.92]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadMute: true },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'crystal' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'flute' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'flute', drumStyle: 'cyber' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'bell_lead' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'crystal', guitarStyle: 'none', arpPattern: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'bell_lead', drumStyle: 'cyber' },
  ],
};
