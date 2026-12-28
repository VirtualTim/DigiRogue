import { BgmTrack } from './types';

// ── Wave 100 Final Boss: Omega Reckoning (E Minor Apocalyptic Symphony) ───
export const FINAL_BOSS_TRACK: BgmTrack = {
  id: 'final_boss',
  title: 'Omega Reckoning',
  rootMidi: 64, // E4
  bpm: 160,
  leadVoice: 'organ_lead',
  bassStyle: 'ostinato_boss',
  arpPattern: 'fast16',
  arpWave: 'triangle',
  drumStyle: 'final_boss',
  padStyle: 'organ',
  guitarStyle: 'chug',
  bossRiff: 'cathedral_power',
  bossBass: 'chug_16',
  echoWet: 0.28,
  masterGain: 0.9,
  sectionA: [
    {
      chord: [0, 'min'],
      lead: [[0, 12, 2, 1.14], [2, 15, 2, 1.06], [4, 19, 4, 1.2], [8, 18, 2, 1.1], [10, 15, 2, 1.06], [12, 14, 4, 1.06]],
      counter: [[0, 0, 8, 0.66], [8, 7, 8, 0.66]],
    },
    {
      chord: [1, 'dim'], // Fdim doom
      lead: [[0, 13, 2, 1.14], [2, 16, 2, 1.1], [4, 19, 4, 1.2], [8, 13, 4, 1.1], [12, 12, 4, 1.06]],
    },
    {
      chord: [3, 'maj'], // G defiance
      lead: [[0, 15, 4, 1.14], [4, 12, 2, 1.04], [6, 15, 2, 1.1], [8, 19, 4, 1.2], [12, 15, 4, 1.08]],
    },
    {
      chord: [-5, 'dom7'], // B7
      lead: [[0, 14, 2, 1.1], [2, 11, 2, 1.04], [4, 14, 4, 1.12], [8, 18, 4, 1.16], [12, 19, 4, 1.22]],
    },
    {
      chord: [0, 'min'],
      lead: [[0, 19, 4, 1.2], [4, 18, 2, 1.12], [6, 15, 2, 1.08], [8, 19, 4, 1.2], [12, 22, 4, 1.24]],
    },
    {
      chord: [5, 'min'], // Am
      lead: [[0, 20, 4, 1.2], [4, 17, 4, 1.14], [8, 15, 4, 1.1], [12, 17, 4, 1.14]],
    },
    {
      chord: [6, 'pow'], // Bb tritone!
      lead: [[0, 18, 4, 1.2], [4, 21, 4, 1.22], [8, 18, 4, 1.14], [12, 13, 4, 1.1]],
    },
    {
      chord: [-5, 'pow'], // B slam
      lead: [[0, 14, 2, 1.14], [2, 14, 2, 1.14], [4, 17, 4, 1.18], [8, 19, 4, 1.22], [12, 14, 4, 1.14]],
    },
  ],
  sectionB: [
    { chord: [8, 'maj'], lead: [[0, 12, 4, 1.08], [4, 15, 4, 1.12], [8, 19, 8, 1.18]] },
    { chord: [6, 'dim'], lead: [[0, 18, 4, 1.14], [4, 15, 4, 1.1], [8, 12, 8, 1.08]] },
    { chord: [5, 'min'], lead: [[0, 17, 4, 1.14], [4, 19, 4, 1.18], [8, 20, 8, 1.22]] },
    { chord: [-5, 'dom7'], lead: [[0, 18, 4, 1.16], [4, 19, 4, 1.2], [8, 23, 8, 1.24]] },
  ],
  sectionC: [
    {
      chord: [6, 'pow'], // Bb tritone apex
      lead: [[0, 18, 6, 1.2], [6, 19, 2, 1.08], [8, 21, 4, 1.22], [12, 18, 4, 1.14]],
      counter: [[0, 6, 8, 0.7], [8, 1, 8, 0.7]],
    },
    {
      chord: [5, 'min'], // Am
      lead: [[0, 17, 4, 1.16], [4, 15, 4, 1.1], [8, 19, 4, 1.2], [12, 17, 4, 1.14]],
      counter: [[0, 5, 8, 0.68], [8, 12, 8, 0.7]],
    },
    {
      chord: [3, 'maj'], // G heroic counter-offensive
      lead: [[0, 19, 4, 1.2], [4, 15, 4, 1.12], [8, 22, 4, 1.24], [12, 19, 4, 1.18]],
      counter: [[0, 3, 8, 0.68], [8, 10, 8, 0.7]],
    },
    {
      chord: [-5, 'pow'], // B slam
      lead: [[0, 17, 4, 1.18], [4, 14, 4, 1.12], [8, 19, 4, 1.22], [12, 14, 4, 1.14]],
      counter: [[0, -5, 8, 0.72], [8, 7, 8, 0.74]],
    },
    {
      chord: [0, 'min'], // Em fury
      lead: [[0, 19, 4, 1.2], [4, 15, 4, 1.14], [8, 22, 4, 1.24], [12, 19, 4, 1.18]],
      counter: [[0, 0, 8, 0.7], [8, 7, 8, 0.72]],
    },
    {
      chord: [1, 'maj'], // F Phrygian crush
      lead: [[0, 20, 4, 1.22], [4, 17, 4, 1.16], [8, 13, 4, 1.14], [12, 17, 4, 1.16]],
      counter: [[0, 1, 8, 0.7], [8, 8, 8, 0.72]],
    },
    {
      chord: [5, 'min'], // Am
      lead: [[0, 20, 4, 1.22], [4, 19, 4, 1.18], [8, 17, 4, 1.14], [12, 15, 4, 1.12]],
      counter: [[0, 5, 8, 0.7], [8, 12, 8, 0.72]],
    },
    {
      chord: [-5, 'dom7'], // B7 finale turnaround
      lead: [[0, 18, 4, 1.2], [4, 19, 4, 1.22], [8, 18, 4, 1.18], [12, 19, 4, 1.24]],
      counter: [[0, -5, 8, 0.74], [8, 11, 8, 0.78]],
    },
  ],
  sectionD: [
    { chord: [0, 'min'], lead: [[0, 12, 8, 1.06], [8, 15, 4, 1.04], [12, 11, 4, 1.0]], counter: [[0, 0, 16, 0.6]] },
    { chord: [8, 'maj'], lead: [[0, 12, 6, 1.06], [8, 15, 4, 1.08], [12, 19, 4, 1.12]], counter: [[0, -4, 16, 0.6]] },
    { chord: [6, 'dim'], lead: [[0, 18, 6, 1.14], [8, 15, 4, 1.08], [12, 12, 4, 1.04]], counter: [[0, 6, 16, 0.64]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 1.1], [4, 14, 4, 1.12], [8, 18, 8, 1.18]], counter: [[0, -5, 16, 0.68]] },
    { chord: [0, 'min'], lead: [[0, 15, 4, 1.12], [4, 19, 4, 1.18], [8, 14, 8, 1.16]] },
    { chord: [3, 'maj'], lead: [[0, 19, 4, 1.18], [4, 15, 4, 1.12], [8, 22, 8, 1.22]] },
    { chord: [1, 'maj'], lead: [[0, 20, 4, 1.2], [4, 17, 4, 1.16], [8, 20, 8, 1.2]] },
    { chord: [-5, 'pow'], lead: [[0, 19, 4, 1.2], [4, 17, 4, 1.18], [8, 19, 8, 1.24]] },
  ],
  arrangement: [
    { section: 'D', label: 'Overture', energy: 'intro', leadVoice: 'organ_lead', drumStyle: 'cathedral' },
    { section: 'A', label: 'Phase 1', energy: 'full', leadVoice: 'brass' },
    { section: 'B', label: 'Ascent', energy: 'build', leadVoice: 'saw_hero' },
    { section: 'C', label: 'Reckoning', energy: 'full', leadVoice: 'organ_lead' },
    { section: 'D', label: 'Requiem', energy: 'breakdown', leadVoice: 'organ_lead', drumStyle: 'cathedral', guitarStyle: 'tremolo' },
    { section: 'C', label: 'Final Reckoning', transpose: 2, energy: 'climax', leadVoice: 'saw_hero' },
  ],
};
