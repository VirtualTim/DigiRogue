import { BOSS_OSTINATO_A, BgmTrack } from './types';

// ── Mini-Boss / Wave %10 Boss: Critical Threat (D Minor Chromatic Rock) ────
export const BOSS_BATTLE_TRACK: BgmTrack = {
  id: 'boss_battle',
  title: 'Critical Threat',
  rootMidi: 62, // D4
  bpm: 154,
  leadVoice: 'brass',
  bassStyle: 'ostinato_boss',
  arpPattern: 'fast16',
  arpWave: 'triangle',
  drumStyle: 'battle_ff6',
  padStyle: 'stabs',
  guitarStyle: 'chug',
  bossRiff: 'gallop',
  bossBass: 'chug_16',
  echoWet: 0.22,
  masterGain: 0.88,
  sectionA: [
    {
      chord: [0, 'min'],
      bass: BOSS_OSTINATO_A,
      lead: [[0, 12, 3, 1.1], [3, 15, 1, 0.88], [4, 14, 2, 1.02], [6, 13, 2, 1.02], [8, 12, 4, 1.08], [12, 7, 4, 0.96]],
      counter: [[0, 0, 2, 0.62], [8, 3, 2, 0.62], [12, 7, 2, 0.62]],
    },
    {
      chord: [1, 'maj'], // Eb Phrygian crunch
      bass: BOSS_OSTINATO_A,
      lead: [[0, 13, 3, 1.1], [3, 12, 1, 0.82], [4, 10, 2, 0.96], [6, 8, 2, 0.96], [8, 13, 4, 1.08], [12, 12, 4, 1.02]],
    },
    {
      chord: [-2, 'min'],
      lead: [[0, 10, 2, 1.0], [2, 12, 2, 1.02], [4, 15, 4, 1.12], [8, 13, 4, 1.04], [12, 10, 4, 1.0]],
    },
    {
      chord: [-5, 'dom7'],
      lead: [[0, 14, 2, 1.1], [2, 11, 2, 0.96], [4, 7, 4, 0.96], [8, 14, 4, 1.1], [12, 16, 4, 1.14]],
    },
    {
      chord: [0, 'min'],
      bass: BOSS_OSTINATO_A,
      lead: [[0, 17, 4, 1.14], [4, 15, 2, 1.04], [6, 14, 2, 1.02], [8, 12, 4, 1.08], [12, 15, 4, 1.12]],
    },
    {
      chord: [1, 'maj'],
      bass: BOSS_OSTINATO_A,
      lead: [[0, 17, 4, 1.14], [4, 13, 4, 1.06], [8, 15, 4, 1.1], [12, 17, 4, 1.14]],
    },
    {
      chord: [3, 'dim'],
      lead: [[0, 18, 4, 1.16], [4, 15, 4, 1.1], [8, 12, 4, 1.06], [12, 15, 4, 1.1]],
    },
    {
      chord: [-5, 'pow'],
      lead: [[0, 14, 2, 1.12], [2, 14, 2, 1.12], [4, 16, 4, 1.16], [8, 19, 4, 1.18], [12, 14, 4, 1.12]],
    },
  ],
  sectionB: [
    { chord: [5, 'min'], lead: [[0, 17, 4, 1.12], [4, 15, 4, 1.06], [8, 12, 8, 1.06]] },
    { chord: [3, 'dim'], lead: [[0, 15, 4, 1.1], [4, 12, 4, 1.06], [8, 18, 8, 1.16]] },
    { chord: [1, 'maj'], lead: [[0, 17, 4, 1.12], [4, 15, 4, 1.08], [8, 13, 8, 1.06]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 1.12], [4, 16, 4, 1.14], [8, 19, 8, 1.18]] },
  ],
  sectionC: [
    {
      chord: [5, 'min'], // Gm climax
      lead: [[0, 17, 6, 1.16], [6, 15, 2, 1.04], [8, 14, 4, 1.06], [12, 15, 4, 1.12]],
      counter: [[0, 5, 8, 0.62], [8, 12, 8, 0.64]],
    },
    {
      chord: [1, 'maj'], // Eb
      lead: [[0, 15, 4, 1.12], [4, 13, 4, 1.06], [8, 17, 4, 1.14], [12, 13, 4, 1.06]],
      counter: [[0, 1, 8, 0.62], [8, 8, 8, 0.64]],
    },
    {
      chord: [-2, 'min'], // Cm
      lead: [[0, 12, 4, 1.08], [4, 15, 4, 1.12], [8, 19, 4, 1.16], [12, 15, 4, 1.1]],
      counter: [[0, -2, 8, 0.6], [8, 5, 8, 0.62]],
    },
    {
      chord: [-5, 'dom7'], // A7
      lead: [[0, 14, 4, 1.12], [4, 16, 4, 1.14], [8, 19, 4, 1.18], [12, 14, 4, 1.12]],
      counter: [[0, -5, 8, 0.64], [8, 7, 8, 0.66]],
    },
    {
      chord: [5, 'min'], // Gm soar!
      lead: [[0, 20, 6, 1.18], [6, 19, 2, 1.08], [8, 17, 4, 1.12], [12, 15, 4, 1.1]],
      counter: [[0, 12, 8, 0.64], [8, 8, 8, 0.62]],
    },
    {
      chord: [3, 'dim'], // Fdim dread
      lead: [[0, 18, 4, 1.16], [4, 15, 4, 1.1], [8, 12, 4, 1.06], [12, 18, 4, 1.16]],
      counter: [[0, 3, 8, 0.64], [8, 9, 8, 0.64]],
    },
    {
      chord: [1, 'maj'], // Eb
      lead: [[0, 17, 4, 1.14], [4, 15, 4, 1.1], [8, 13, 4, 1.08], [12, 17, 4, 1.14]],
      counter: [[0, 8, 8, 0.64], [8, 1, 8, 0.6]],
    },
    {
      chord: [-5, 'pow'], // A slam
      lead: [[0, 16, 2, 1.14], [2, 14, 2, 1.1], [4, 12, 4, 1.1], [8, 14, 4, 1.14], [12, 16, 4, 1.18]],
      counter: [[0, -5, 8, 0.66], [8, 0, 8, 0.68]],
    },
  ],
  sectionD: [
    { chord: [0, 'min'], bass: BOSS_OSTINATO_A, lead: [[0, 0, 8, 0.96], [8, 3, 4, 0.96], [12, 1, 4, 0.96]] },
    { chord: [-4, 'maj'], lead: [[0, 8, 6, 0.98], [8, 12, 8, 1.04]] },
    { chord: [1, 'maj'], lead: [[0, 13, 8, 1.04], [8, 10, 8, 0.98]] },
    { chord: [-5, 'dim'], lead: [[0, 10, 4, 1.02], [4, 7, 4, 0.98], [8, 13, 8, 1.1]] },
    { chord: [0, 'min'], bass: BOSS_OSTINATO_A, lead: [[0, 12, 4, 1.04], [4, 15, 4, 1.08], [8, 14, 8, 1.06]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.06], [4, 17, 4, 1.1], [8, 15, 8, 1.08]] },
    { chord: [3, 'dim'], lead: [[0, 15, 4, 1.08], [4, 18, 4, 1.14], [8, 15, 8, 1.1]] },
    { chord: [-5, 'dom7'], lead: [[0, 16, 4, 1.12], [4, 14, 4, 1.08], [8, 16, 8, 1.16]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadVoice: 'crystal', arpPattern: 'none' },
    { section: 'A', label: 'Verse 1', energy: 'full', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'saw_hero' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'organ_lead', guitarStyle: 'tremolo' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass', drumStyle: 'final_boss' },
  ],
};
