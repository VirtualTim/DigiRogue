import { BgmTrack } from './types';

// ── 13. Virus Core: Viral Override (G Phrygian — Glitchy Aggrotech / Cyber-Metal)
export const VIRUS_CORE_TRACK: BgmTrack = {
  id: 'virus_core',
  title: 'Viral Override',
  rootMidi: 67, // G4
  bpm: 152,
  leadVoice: 'saw_hero',
  bassStyle: 'ostinato_boss',
  arpPattern: 'fast16',
  arpWave: 'triangle',
  drumStyle: 'industrial',
  padStyle: 'stabs',
  guitarStyle: 'sync_stab',
  bossRiff: 'chug_16',
  bossBass: 'chug_16',
  echoWet: 0.2,
  masterGain: 0.84,
  // 8-bar Corrupted Alarm Verse
  sectionA: [
    { chord: [0, 'min'], lead: [[0, 0, 2, 1.06], [2, 1, 2, 1.08], [4, 0, 1, 0.82], [6, 7, 2, 1.02], [8, 7, 2, 1.06], [10, 7, 2, 1.0], [12, 3, 2, 0.96], [14, 1, 2, 1.02]] },
    { chord: [1, 'maj'], lead: [[0, 1, 2, 1.06], [2, 5, 2, 1.06], [4, 8, 4, 1.1], [8, 8, 2, 1.02], [10, 5, 2, 0.96], [12, 1, 4, 1.02]] },
    { chord: [-2, 'min'], lead: [[0, 5, 2, 1.02], [2, 8, 2, 1.06], [4, 10, 4, 1.08], [10, 5, 2, 0.96], [12, 3, 4, 0.96]] },
    { chord: [0, 'dim'], lead: [[0, 6, 2, 1.08], [2, 3, 2, 1.0], [4, 0, 2, 0.96], [6, 6, 2, 1.08], [8, 12, 4, 1.12], [12, 13, 4, 1.12]] },
    {
      chord: [0, 'min'],
      lead: [[0, 12, 2, 1.1], [2, 13, 2, 1.12], [4, 12, 2, 1.06], [6, 7, 2, 1.0], [8, 15, 4, 1.14], [12, 13, 4, 1.1]],
      counter: [[0, 0, 4, 0.56], [8, 3, 8, 0.56]],
    },
    {
      chord: [1, 'maj'],
      lead: [[0, 13, 2, 1.1], [2, 17, 2, 1.12], [4, 20, 4, 1.16], [8, 17, 4, 1.1], [12, 13, 4, 1.06]],
    },
    {
      chord: [-2, 'min'],
      lead: [[0, 17, 4, 1.12], [4, 15, 4, 1.08], [8, 10, 4, 1.04], [12, 13, 4, 1.08]],
    },
    {
      chord: [-5, 'dom7'],
      lead: [[0, 12, 2, 1.1], [2, 11, 2, 1.04], [4, 14, 2, 1.12], [6, 12, 2, 1.08], [8, 11, 4, 1.04], [12, 7, 4, 1.02]],
    },
  ],
  // 4-bar Virus Surge Pre-Chorus
  sectionB: [
    { chord: [0, 'dim'], lead: [[0, 6, 4, 1.08], [4, 9, 4, 1.1], [8, 12, 8, 1.14]] },
    { chord: [1, 'maj'], lead: [[0, 8, 4, 1.08], [4, 12, 4, 1.1], [8, 13, 8, 1.14]] },
    { chord: [3, 'pow'], lead: [[0, 10, 4, 1.1], [4, 13, 4, 1.12], [8, 15, 8, 1.16]] },
    { chord: [-5, 'dom7'], lead: [[0, 12, 2, 1.12], [2, 14, 2, 1.12], [4, 14, 4, 1.14], [8, 19, 8, 1.18]] },
  ],
  // 8-bar Frantic Core-Breach Chorus
  sectionC: [
    {
      chord: [3, 'pow'], // Bb
      lead: [[0, 15, 4, 1.14], [4, 13, 2, 1.08], [6, 12, 2, 1.04], [8, 10, 4, 1.04], [12, 15, 4, 1.12]],
      counter: [[0, 3, 8, 0.58], [8, 10, 8, 0.6]],
    },
    {
      chord: [1, 'maj'], // Ab
      lead: [[0, 13, 4, 1.12], [4, 12, 2, 1.06], [6, 8, 2, 1.0], [8, 13, 4, 1.1], [12, 17, 4, 1.14]],
      counter: [[0, 1, 8, 0.58], [8, 8, 8, 0.6]],
    },
    {
      chord: [5, 'min'], // Cm
      lead: [[0, 15, 4, 1.14], [4, 12, 2, 1.06], [6, 8, 2, 1.0], [8, 12, 4, 1.08], [12, 15, 4, 1.12]],
      counter: [[0, 5, 8, 0.58], [8, 12, 8, 0.6]],
    },
    {
      chord: [-5, 'dom7'], // D7
      lead: [[0, 14, 4, 1.12], [4, 11, 4, 1.06], [8, 14, 4, 1.12], [12, 16, 4, 1.16]],
      counter: [[0, -5, 8, 0.6], [8, 2, 8, 0.62]],
    },
    {
      chord: [3, 'pow'], // Bb peak!
      lead: [[0, 19, 4, 1.18], [4, 15, 4, 1.1], [8, 13, 4, 1.08], [12, 17, 4, 1.14]],
      counter: [[0, 10, 8, 0.6], [8, 7, 8, 0.6]],
    },
    {
      chord: [1, 'maj'], // Ab
      lead: [[0, 20, 4, 1.18], [4, 17, 4, 1.12], [8, 13, 4, 1.08], [12, 8, 4, 1.06]],
      counter: [[0, 8, 8, 0.6], [8, 1, 8, 0.58]],
    },
    {
      chord: [0, 'dim'], // Gdim panic!
      lead: [[0, 18, 4, 1.16], [4, 15, 4, 1.1], [8, 12, 4, 1.08], [12, 13, 4, 1.1]],
      counter: [[0, 6, 8, 0.62], [8, 0, 8, 0.6]],
    },
    {
      chord: [-5, 'dom7'], // D7 slam
      lead: [[0, 14, 2, 1.14], [2, 14, 2, 1.12], [4, 11, 4, 1.1], [8, 14, 4, 1.14], [12, 14, 4, 1.18]],
      counter: [[0, -5, 8, 0.62], [8, 7, 8, 0.66]],
    },
  ],
  // 8-bar Static Glitch Breakdown Bridge
  sectionD: [
    { chord: [0, 'min'], lead: [[0, 7, 6, 0.92], [8, 7, 4, 0.94], [12, 7, 4, 0.9]] },
    { chord: [1, 'maj'], lead: [[0, 8, 6, 0.94], [8, 5, 4, 0.9], [12, 1, 4, 0.88]] },
    { chord: [-2, 'min'], lead: [[0, 5, 6, 0.92], [8, 8, 4, 0.94], [12, 10, 4, 0.96]] },
    { chord: [0, 'dim'], lead: [[0, 6, 6, 0.98], [8, 12, 4, 1.02], [12, 13, 4, 1.04]] },
    { chord: [0, 'min'], lead: [[0, 12, 4, 1.02], [4, 13, 4, 1.04], [8, 12, 8, 1.02]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.04], [4, 17, 4, 1.08], [8, 13, 8, 1.06]] },
    { chord: [3, 'pow'], lead: [[0, 15, 4, 1.08], [4, 13, 4, 1.06], [8, 17, 8, 1.12]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 1.08], [4, 14, 4, 1.1], [8, 19, 8, 1.16]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'organ_lead', arpPattern: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'brass' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero', drumStyle: 'battle_ff6' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'brass' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'organ_lead', guitarStyle: 'none', bassStyle: 'pulse_sub' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'saw_hero', drumStyle: 'final_boss' },
  ],
};
