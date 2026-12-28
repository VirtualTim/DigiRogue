import { BgmTrack, INDUSTRIAL_BASS } from './types';

// ── 9. Chrome Foundry: Chrome Anvil (F Minor — Industrial Groove Metal)
export const CHROME_FOUNDRY_TRACK: BgmTrack = {
  id: 'chrome_foundry',
  title: 'Chrome Anvil',
  rootMidi: 65, // F4
  bpm: 134,
  leadVoice: 'brass',
  bassStyle: 'sync_rock',
  arpPattern: 'offbeat',
  arpWave: 'triangle',
  drumStyle: 'industrial',
  padStyle: 'stabs',
  guitarStyle: 'sync_stab',
  bossRiff: 'industrial_stomp',
  bossBass: 'sync_drop',
  echoWet: 0.22,
  masterGain: 0.85,
  // 8-bar Mechanical Foundry Verse
  sectionA: [
    { chord: [0, 'pow'], bass: INDUSTRIAL_BASS, lead: [[0, 0, 2, 1.0], [3, 0, 1, 0.78], [4, 7, 2, 1.02], [6, 7, 2, 1.0], [8, 7, 4, 0.96]] },
    { chord: [-2, 'maj'], bass: INDUSTRIAL_BASS, lead: [[0, 10, 3, 1.0], [3, 7, 1, 0.8], [4, 5, 4, 0.92], [10, 10, 2, 0.98], [12, 12, 4, 1.02]] },
    { chord: [-4, 'maj'], bass: INDUSTRIAL_BASS, lead: [[0, 8, 2, 0.98], [2, 12, 2, 1.02], [4, 15, 6, 1.06], [12, 7, 4, 0.94]] },
    { chord: [-5, 'pow'], bass: INDUSTRIAL_BASS, lead: [[0, 7, 2, 1.0], [3, 10, 1, 0.8], [4, 12, 4, 1.06], [10, 10, 2, 0.98], [12, 7, 4, 0.96]] },
    {
      chord: [0, 'pow'],
      bass: INDUSTRIAL_BASS,
      lead: [[0, 12, 2, 1.06], [3, 12, 1, 0.82], [4, 15, 4, 1.1], [8, 12, 4, 1.04], [12, 12, 4, 1.0]],
      counter: [[0, 0, 4, 0.56], [8, 7, 8, 0.56]],
    },
    {
      chord: [-2, 'maj'],
      bass: INDUSTRIAL_BASS,
      lead: [[0, 10, 2, 1.02], [2, 14, 2, 1.06], [4, 17, 4, 1.12], [8, 14, 4, 1.04], [12, 10, 4, 0.98]],
    },
    {
      chord: [1, 'maj'], // Gb industrial crunch!
      bass: INDUSTRIAL_BASS,
      lead: [[0, 13, 2, 1.08], [3, 13, 1, 0.84], [4, 20, 4, 1.14], [8, 13, 4, 1.06], [12, 10, 4, 0.98]],
    },
    {
      chord: [-5, 'dom7'], // C7 slam
      bass: INDUSTRIAL_BASS,
      lead: [[0, 14, 2, 1.06], [4, 11, 2, 1.02], [8, 14, 2, 1.06], [12, 14, 4, 1.12]],
    },
  ],
  // 4-bar Piston Pre-Chorus
  sectionB: [
    { chord: [-4, 'maj'], lead: [[0, 8, 4, 1.0], [4, 12, 4, 1.04], [8, 15, 8, 1.08]] },
    { chord: [-2, 'maj'], lead: [[0, 10, 4, 1.02], [4, 14, 4, 1.06], [8, 17, 8, 1.1]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.06], [4, 17, 4, 1.1], [8, 20, 8, 1.14]] },
    { chord: [-5, 'pow'], lead: [[0, 12, 2, 1.06], [4, 14, 2, 1.1], [8, 19, 8, 1.16]] },
  ],
  // 8-bar Heavy Smelter Chorus
  sectionC: [
    {
      chord: [5, 'min'], // Bbm
      lead: [[0, 12, 6, 1.1], [6, 12, 2, 1.0], [8, 10, 4, 1.02], [12, 12, 4, 1.08]],
      counter: [[0, 5, 8, 0.56], [8, 8, 8, 0.56]],
    },
    {
      chord: [3, 'maj'], // Ab
      lead: [[0, 15, 6, 1.12], [6, 12, 2, 1.0], [8, 10, 4, 0.98], [12, 12, 4, 1.04]],
      counter: [[0, 3, 8, 0.56], [8, 10, 8, 0.56]],
    },
    {
      chord: [-2, 'maj'], // Eb
      lead: [[0, 14, 4, 1.08], [4, 10, 4, 1.0], [8, 14, 4, 1.08], [12, 17, 4, 1.12]],
      counter: [[0, -2, 8, 0.54], [8, 5, 8, 0.56]],
    },
    {
      chord: [0, 'pow'], // F5
      lead: [[0, 12, 6, 1.1], [6, 15, 2, 1.04], [8, 12, 4, 1.06], [12, 7, 4, 1.0]],
      counter: [[0, 0, 8, 0.58], [8, 7, 8, 0.58]],
    },
    {
      chord: [5, 'min'], // Bbm high!
      lead: [[0, 17, 6, 1.14], [6, 15, 2, 1.04], [8, 12, 4, 1.06], [12, 17, 4, 1.12]],
      counter: [[0, 8, 8, 0.58], [8, 12, 8, 0.6]],
    },
    {
      chord: [3, 'maj'], // Ab
      lead: [[0, 19, 4, 1.16], [4, 15, 4, 1.06], [8, 12, 4, 1.04], [12, 15, 4, 1.1]],
      counter: [[0, 7, 8, 0.58], [8, 3, 8, 0.56]],
    },
    {
      chord: [1, 'maj'], // Gb crunch
      lead: [[0, 20, 4, 1.14], [4, 13, 4, 1.06], [8, 15, 4, 1.1], [12, 20, 4, 1.14]],
      counter: [[0, 1, 8, 0.58], [8, 8, 8, 0.6]],
    },
    {
      chord: [-5, 'dom7'], // C7 turnaround
      lead: [[0, 14, 4, 1.12], [4, 14, 4, 1.06], [8, 11, 4, 1.04], [12, 14, 4, 1.08]],
      counter: [[0, -5, 8, 0.6], [8, 2, 8, 0.62]],
    },
  ],
  // 8-bar Stripped Piston Bridge
  sectionD: [
    { chord: [0, 'min7'], bass: INDUSTRIAL_BASS, lead: [[0, 7, 6, 0.9], [10, 10, 6, 0.92]] },
    { chord: [-4, 'maj'], bass: INDUSTRIAL_BASS, lead: [[0, 8, 8, 0.92], [8, 12, 8, 0.96]] },
    { chord: [-2, 'maj'], bass: INDUSTRIAL_BASS, lead: [[0, 10, 6, 0.94], [8, 14, 8, 0.98]] },
    { chord: [-5, 'pow'], bass: INDUSTRIAL_BASS, lead: [[0, 7, 8, 0.96], [8, 12, 8, 1.0]] },
    { chord: [0, 'pow'], lead: [[0, 12, 4, 0.98], [4, 15, 4, 1.02], [8, 12, 8, 1.0]] },
    { chord: [1, 'maj'], lead: [[0, 13, 4, 1.02], [4, 20, 4, 1.08], [8, 13, 8, 1.04]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 4, 1.04], [4, 17, 4, 1.08], [8, 19, 8, 1.12]] },
    { chord: [-5, 'dom7'], lead: [[0, 14, 4, 1.08], [4, 11, 4, 1.04], [8, 14, 8, 1.12]] },
  ],
  arrangement: [
    { section: 'D', label: 'Intro', energy: 'intro', leadMute: true },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'brass' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'saw_hero' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'saw_hero' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'organ_lead' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'bell_lead', guitarStyle: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass', drumStyle: 'battle_ff6' },
  ],
};
