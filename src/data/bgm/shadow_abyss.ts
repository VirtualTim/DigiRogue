import { BgmTrack } from './types';

// ── 8. Shadow Abyss: Abyssal Echo (C Minor — Slow Atmospheric Doom / Post-Rock)
export const SHADOW_ABYSS_TRACK: BgmTrack = {
  id: 'shadow_abyss',
  title: 'Abyssal Echo',
  rootMidi: 60, // C4
  bpm: 106,
  leadVoice: 'bell_lead',
  bassStyle: 'pedal_float',
  arpPattern: 'down',
  arpWave: 'triangle',
  drumStyle: 'ambient_pulse',
  padStyle: 'organ',
  guitarStyle: 'tremolo',
  bossRiff: 'half_time',
  bossBass: 'pedal_8',
  echoWet: 0.38,
  masterGain: 0.87,
  // 8-bar Haunting Cavern Verse (Cm -> Ab -> F#dim -> G7)
  sectionA: [
    { chord: [0, 'min'], lead: [[0, 12, 8, 0.94], [8, 15, 4, 0.9], [12, 14, 4, 0.86]] },
    { chord: [-4, 'maj'], lead: [[0, 12, 6, 0.9], [8, 8, 8, 0.86]] },
    { chord: [-6, 'dim'], lead: [[0, 9, 6, 0.94], [8, 12, 4, 0.92], [12, 9, 4, 0.86]] },
    { chord: [-5, 'dom7'], lead: [[0, 11, 8, 0.94], [8, 14, 4, 0.98], [12, 11, 4, 0.88]] },
    {
      chord: [0, 'min'],
      lead: [[0, 15, 6, 1.0], [6, 14, 2, 0.86], [8, 12, 8, 0.94]],
      counter: [[0, 0, 16, 0.4]],
    },
    {
      chord: [1, 'maj'], // Db Neapolitan chill!
      lead: [[0, 13, 8, 1.0], [8, 8, 4, 0.9], [12, 13, 4, 0.96]],
      counter: [[0, 1, 16, 0.42]],
    },
    {
      chord: [-4, 'maj7'],
      lead: [[0, 12, 6, 0.96], [8, 15, 4, 0.98], [12, 12, 4, 0.9]],
      counter: [[0, -4, 16, 0.4]],
    },
    {
      chord: [-5, 'dom7'],
      lead: [[0, 14, 6, 1.0], [8, 11, 4, 0.92], [12, 14, 4, 0.98]],
    },
  ],
  // 4-bar Dread Swell Pre-Chorus
  sectionB: [
    { chord: [5, 'min'], lead: [[0, 17, 8, 1.02], [8, 15, 8, 0.98]] },
    { chord: [-6, 'dim'], lead: [[0, 15, 8, 1.04], [8, 12, 8, 0.98]] },
    { chord: [1, 'maj'], lead: [[0, 13, 8, 1.04], [8, 17, 8, 1.08]] },
    { chord: [-5, 'pow'], lead: [[0, 14, 4, 1.04], [4, 14, 4, 1.06], [8, 17, 8, 1.1]] },
  ],
  // 8-bar Crushing Doom Swell Chorus
  sectionC: [
    {
      chord: [0, 'min'],
      lead: [[0, 15, 8, 1.08], [8, 19, 4, 1.1], [12, 17, 4, 1.04]],
      counter: [[0, 0, 8, 0.56], [8, 7, 8, 0.58]],
    },
    {
      chord: [1, 'maj'], // Db vast shadow!
      lead: [[0, 17, 8, 1.1], [8, 13, 4, 1.02], [12, 17, 4, 1.06]],
      counter: [[0, 1, 8, 0.56], [8, 8, 8, 0.58]],
    },
    {
      chord: [-4, 'maj'], // Ab
      lead: [[0, 15, 6, 1.06], [6, 12, 2, 0.94], [8, 8, 8, 0.98]],
      counter: [[0, -4, 8, 0.54], [8, 3, 8, 0.56]],
    },
    {
      chord: [-5, 'dom7'], // G7
      lead: [[0, 14, 8, 1.06], [8, 11, 8, 1.0]],
      counter: [[0, -5, 8, 0.58], [8, 2, 8, 0.58]],
    },
    {
      chord: [5, 'min'], // Fm peak
      lead: [[0, 20, 8, 1.12], [8, 17, 4, 1.06], [12, 15, 4, 1.02]],
      counter: [[0, 5, 8, 0.58], [8, 12, 8, 0.6]],
    },
    {
      chord: [-6, 'dim'], // F#dim abyss open
      lead: [[0, 18, 8, 1.12], [8, 15, 4, 1.04], [12, 12, 4, 1.0]],
      counter: [[0, 6, 8, 0.6], [8, 0, 8, 0.58]],
    },
    {
      chord: [1, 'maj'], // Db
      lead: [[0, 17, 8, 1.1], [8, 13, 8, 1.04]],
      counter: [[0, 1, 8, 0.58], [8, 8, 8, 0.58]],
    },
    {
      chord: [-5, 'pow'], // G
      lead: [[0, 14, 4, 1.06], [4, 11, 4, 1.0], [8, 14, 8, 1.08]],
      counter: [[0, -5, 16, 0.62]],
    },
  ],
  // 8-bar Near-Silent Abyss Bridge
  sectionD: [
    { chord: [0, 'min7'], lead: [[0, 12, 12, 0.82]] },
    { chord: [1, 'maj7'], lead: [[0, 13, 12, 0.84]] },
    { chord: [-4, 'maj7'], lead: [[0, 12, 10, 0.86]] },
    { chord: [-5, 'dim'], lead: [[0, 10, 6, 0.86], [8, 13, 8, 0.9]] },
    { chord: [0, 'min7'], lead: [[0, 15, 8, 0.9], [8, 11, 8, 0.88]] },
    { chord: [1, 'maj7'], lead: [[0, 13, 8, 0.92], [8, 17, 8, 0.96]] },
    { chord: [5, 'min7'], lead: [[0, 15, 8, 0.94], [8, 12, 8, 0.92]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 8, 0.98], [8, 11, 8, 0.96]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'bell_lead', guitarStyle: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'bell_lead' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'organ_lead' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'organ_lead', drumStyle: 'cathedral' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'crystal' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'bell_lead', drumStyle: 'ambient_pulse', guitarStyle: 'none', arpPattern: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass', drumStyle: 'cathedral' },
  ],
};
