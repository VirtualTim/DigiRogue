import { BgmTrack } from './types';

// ── Rival Tamer Battle: Rival Signal (C#m -> E — Anime Guitar Duel) ───────
export const TAMER_BATTLE_TRACK: BgmTrack = {
  id: 'tamer_battle',
  title: 'Rival Signal',
  rootMidi: 61, // C#4
  bpm: 152,
  leadVoice: 'saw_hero',
  bassStyle: 'sync_rock',
  arpPattern: 'fast16',
  arpWave: 'triangle',
  drumStyle: 'battle_ff6',
  padStyle: 'stabs',
  guitarStyle: 'gallop_riff',
  bossRiff: 'sync_drop',
  bossBass: 'sync_drop',
  echoWet: 0.22,
  masterGain: 0.86,
  sectionA: [
    {
      chord: [0, 'min'],
      lead: [[0, 12, 2, 1.05], [2, 12, 1, 0.72], [3, 15, 3, 1.04], [8, 12, 2, 1.0], [10, 10, 2, 0.92], [12, 7, 4, 1.0]],
      counter: [[0, 0, 2, 0.56], [3, 7, 3, 0.54]],
    },
    {
      chord: [-4, 'maj'], // A
      lead: [[0, 8, 3, 1.0], [3, 10, 1, 0.78], [4, 12, 4, 1.05], [8, 10, 4, 0.94], [12, 8, 4, 0.94]],
    },
    {
      chord: [-2, 'maj'], // B
      lead: [[0, 10, 2, 1.0], [2, 14, 2, 1.02], [4, 17, 4, 1.08], [8, 14, 4, 0.98], [12, 10, 4, 0.98]],
    },
    {
      chord: [-5, 'dom7'], // G#7
      lead: [[0, 7, 2, 0.96], [2, 11, 2, 0.96], [4, 11, 4, 1.08], [8, 14, 4, 1.04], [12, 14, 4, 1.1]],
    },
    {
      chord: [0, 'min'],
      lead: [[0, 15, 2, 1.1], [2, 12, 2, 1.0], [4, 19, 4, 1.14], [8, 17, 4, 1.06], [12, 14, 4, 1.02]],
      counter: [[0, 0, 4, 0.6], [8, 7, 8, 0.6]],
    },
    {
      chord: [5, 'min7'], // F#m7
      lead: [[0, 17, 4, 1.1], [4, 15, 4, 1.04], [8, 12, 4, 1.0], [12, 10, 4, 0.94]],
    },
    {
      chord: [-4, 'maj'], // A
      lead: [[0, 12, 2, 1.04], [2, 15, 2, 1.08], [4, 19, 4, 1.14], [8, 15, 4, 1.04], [12, 12, 4, 1.0]],
    },
    {
      chord: [-2, 'maj'], // B slam
      lead: [[0, 14, 2, 1.08], [2, 15, 2, 1.1], [4, 17, 4, 1.14], [8, 19, 4, 1.16], [12, 14, 4, 1.06]],
    },
  ],
  sectionB: [
    { chord: [5, 'min7'], lead: [[0, 12, 4, 1.0], [4, 15, 4, 1.04], [8, 17, 8, 1.08]] },
    { chord: [-4, 'maj'], lead: [[0, 12, 4, 1.02], [4, 15, 4, 1.06], [8, 19, 8, 1.12]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 4, 1.04], [4, 17, 4, 1.08], [8, 19, 8, 1.12]] },
    { chord: [-5, 'dom7'], lead: [[0, 16, 2, 1.1], [4, 14, 2, 1.08], [8, 14, 4, 1.08], [12, 19, 4, 1.16]] },
  ],
  sectionC: [
    {
      chord: [3, 'maj'], // E major chorus!
      lead: [[0, 15, 6, 1.12], [6, 14, 2, 0.98], [8, 15, 4, 1.08], [12, 19, 4, 1.16]],
      counter: [[0, 3, 8, 0.6], [8, 7, 8, 0.62]],
    },
    {
      chord: [-2, 'maj'], // B
      lead: [[0, 17, 4, 1.1], [4, 14, 4, 1.02], [8, 10, 4, 0.96], [12, 14, 4, 1.06]],
      counter: [[0, -2, 8, 0.58], [8, 5, 8, 0.6]],
    },
    {
      chord: [-4, 'maj'], // A
      lead: [[0, 12, 4, 1.06], [4, 15, 4, 1.1], [8, 19, 4, 1.14], [12, 15, 4, 1.04]],
      counter: [[0, -4, 8, 0.58], [8, 0, 8, 0.6]],
    },
    {
      chord: [-5, 'pow'], // G#5
      lead: [[0, 11, 2, 1.06], [2, 14, 2, 1.08], [4, 16, 4, 1.12], [8, 14, 4, 1.06], [12, 14, 4, 1.04]],
      counter: [[0, -5, 8, 0.62], [8, 2, 8, 0.64]],
    },
    {
      chord: [3, 'maj'], // E apex
      lead: [[0, 19, 6, 1.16], [6, 17, 2, 1.04], [8, 15, 4, 1.08], [12, 22, 4, 1.16]],
      counter: [[0, 7, 8, 0.62], [8, 10, 8, 0.64]],
    },
    {
      chord: [-2, 'maj'], // B
      lead: [[0, 19, 4, 1.14], [4, 17, 4, 1.08], [8, 14, 4, 1.04], [12, 17, 4, 1.1]],
      counter: [[0, 5, 8, 0.6], [8, 10, 8, 0.62]],
    },
    {
      chord: [-4, 'maj'], // A
      lead: [[0, 15, 4, 1.1], [4, 12, 4, 1.04], [8, 15, 4, 1.1], [12, 19, 4, 1.14]],
      counter: [[0, 0, 8, 0.6], [8, 3, 8, 0.62]],
    },
    {
      chord: [-5, 'dom7'], // G#7 turnaround
      lead: [[0, 16, 4, 1.12], [4, 14, 4, 1.08], [8, 14, 4, 1.08], [12, 11, 4, 1.02]],
      counter: [[0, -5, 8, 0.62], [8, 7, 8, 0.66]],
    },
  ],
  sectionD: [
    { chord: [5, 'min7'], lead: [[0, 12, 6, 0.96], [8, 15, 8, 1.0]] },
    { chord: [-4, 'maj'], lead: [[0, 8, 6, 0.94], [8, 12, 8, 1.0]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 6, 0.98], [8, 10, 8, 0.94]] },
    { chord: [-5, 'dom7'], lead: [[0, 11, 4, 0.98], [4, 14, 4, 1.02], [8, 16, 8, 1.08]] },
    { chord: [5, 'min7'], lead: [[0, 17, 4, 1.06], [4, 15, 4, 1.02], [8, 12, 8, 1.0]] },
    { chord: [-4, 'maj'], lead: [[0, 15, 4, 1.06], [4, 19, 4, 1.12], [8, 15, 8, 1.06]] },
    { chord: [-2, 'maj'], lead: [[0, 17, 4, 1.1], [4, 19, 4, 1.14], [8, 22, 8, 1.18]] },
    { chord: [-5, 'pow'], lead: [[0, 19, 4, 1.14], [4, 16, 4, 1.1], [8, 14, 4, 1.08], [12, 14, 4, 1.06]] },
  ],
  arrangement: [
    { section: 'A', label: 'Intro', energy: 'intro', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'saw_hero' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'A', label: 'Verse 2', energy: 'verse', leadVoice: 'crystal' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'organ_lead', guitarStyle: 'post_punk' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass' },
  ],
};
