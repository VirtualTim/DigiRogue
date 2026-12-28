import { BgmTrack, POST_PUNK_BASS_8 } from './types';

// ── 7. Circuit Grid: Neon Gridlock (A Minor — Joy Division × New Order Post-Punk)
export const CIRCUIT_GRID_TRACK: BgmTrack = {
  id: 'circuit_grid',
  title: 'Neon Gridlock',
  rootMidi: 57, // A3
  bpm: 124,
  swing: 0.04,
  leadVoice: 'crystal',
  bassStyle: 'octave_16',
  arpPattern: 'broken',
  arpWave: 'triangle',
  drumStyle: 'cyber',
  padStyle: 'swell',
  guitarStyle: 'post_punk',
  bossRiff: 'sync_drop',
  bossBass: 'octave_drive',
  echoWet: 0.32,
  masterGain: 0.85,
  // 8-bar Driving Bass-First Post-Punk Verse
  sectionA: [
    { chord: [0, 'min7'], bass: POST_PUNK_BASS_8, lead: [[0, 12, 6, 0.9], [8, 15, 4, 0.92], [12, 12, 4, 0.86]] },
    { chord: [-4, 'maj7'], bass: POST_PUNK_BASS_8, lead: [[0, 8, 8, 0.9], [8, 12, 4, 0.92], [12, 10, 4, 0.86]] },
    { chord: [-2, 'maj'], bass: POST_PUNK_BASS_8, lead: [[0, 10, 4, 0.9], [4, 14, 6, 0.96], [12, 10, 4, 0.86]] },
    { chord: [-5, 'min7'], bass: POST_PUNK_BASS_8, lead: [[0, 7, 8, 0.88], [8, 10, 4, 0.88], [12, 12, 4, 0.92]] },
    {
      chord: [0, 'min7'],
      bass: POST_PUNK_BASS_8,
      lead: [[0, 15, 4, 0.96], [4, 12, 4, 0.9], [8, 19, 4, 1.0], [12, 15, 4, 0.94]],
      counter: [[0, 0, 8, 0.36], [8, 7, 8, 0.38]],
    },
    {
      chord: [-4, 'maj7'],
      bass: POST_PUNK_BASS_8,
      lead: [[0, 15, 6, 0.98], [8, 12, 4, 0.92], [12, 8, 4, 0.86]],
      counter: [[0, -4, 8, 0.36]],
    },
    {
      chord: [-2, 'maj'],
      bass: POST_PUNK_BASS_8,
      lead: [[0, 14, 4, 0.96], [4, 17, 4, 1.0], [8, 14, 4, 0.94], [12, 10, 4, 0.88]],
      counter: [[0, -2, 8, 0.38]],
    },
    {
      chord: [-5, 'min7'],
      bass: POST_PUNK_BASS_8,
      lead: [[0, 12, 6, 0.94], [8, 10, 4, 0.88], [12, 7, 4, 0.84]],
    },
  ],
  // 4-bar Pulsing Pre-Chorus
  sectionB: [
    { chord: [5, 'min7'], lead: [[0, 12, 4, 0.94], [4, 14, 4, 0.96], [8, 17, 8, 1.02]] },
    { chord: [-5, 'min7'], lead: [[0, 14, 4, 0.96], [4, 12, 4, 0.92], [8, 10, 8, 0.94]] },
    { chord: [-4, 'maj7'], lead: [[0, 12, 4, 0.96], [4, 15, 4, 1.0], [8, 19, 8, 1.06]] },
    { chord: [-2, 'maj'], lead: [[0, 17, 4, 1.02], [4, 14, 4, 0.96], [8, 19, 8, 1.06]] },
  ],
  // 8-bar Euphoric Darkwave Chorus (C -> G -> F -> Em lift!)
  sectionC: [
    {
      chord: [3, 'maj7'], // Cmaj7
      lead: [[0, 15, 6, 1.04], [6, 14, 2, 0.92], [8, 12, 4, 0.96], [12, 19, 4, 1.06]],
      counter: [[0, 7, 8, 0.48], [8, 10, 8, 0.48]],
    },
    {
      chord: [-2, 'maj'], // G
      lead: [[0, 14, 6, 1.02], [6, 10, 2, 0.9], [8, 14, 4, 0.98], [12, 17, 4, 1.02]],
      counter: [[0, 5, 8, 0.46], [8, 2, 8, 0.46]],
    },
    {
      chord: [-4, 'maj7'], // Fmaj7
      lead: [[0, 15, 6, 1.04], [6, 12, 2, 0.92], [8, 12, 4, 0.96], [12, 8, 4, 0.9]],
      counter: [[0, 0, 8, 0.46], [8, 3, 8, 0.48]],
    },
    {
      chord: [-5, 'min7'], // Em7
      lead: [[0, 12, 4, 0.98], [4, 10, 4, 0.92], [8, 7, 8, 0.9]],
      counter: [[0, -5, 8, 0.46], [8, 2, 8, 0.46]],
    },
    {
      chord: [3, 'maj7'], // Cmaj7
      lead: [[0, 19, 6, 1.08], [6, 15, 2, 0.96], [8, 15, 4, 1.0], [12, 19, 4, 1.06]],
      counter: [[0, 10, 8, 0.5], [8, 7, 8, 0.48]],
    },
    {
      chord: [-2, 'maj'], // G
      lead: [[0, 17, 4, 1.04], [4, 14, 4, 0.98], [8, 17, 4, 1.04], [12, 22, 4, 1.1]],
      counter: [[0, 5, 8, 0.48], [8, 10, 8, 0.5]],
    },
    {
      chord: [-4, 'maj7'], // Fmaj7
      lead: [[0, 20, 6, 1.08], [6, 15, 2, 0.96], [8, 12, 8, 0.96]],
      counter: [[0, 8, 8, 0.5], [8, 0, 8, 0.48]],
    },
    {
      chord: [-5, 'sus4'], // Esus4 glide
      lead: [[0, 15, 4, 1.02], [4, 12, 4, 0.96], [8, 10, 4, 0.94], [12, 12, 4, 0.98]],
    },
  ],
  // 8-bar Minimal Darkwave Bridge
  sectionD: [
    { chord: [0, 'min7'], bass: POST_PUNK_BASS_8, lead: [[0, 12, 8, 0.84], [8, 10, 8, 0.82]] },
    { chord: [-4, 'maj7'], bass: POST_PUNK_BASS_8, lead: [[0, 8, 8, 0.86], [8, 12, 8, 0.88]] },
    { chord: [5, 'min7'], bass: POST_PUNK_BASS_8, lead: [[0, 12, 8, 0.88], [8, 15, 8, 0.92]] },
    { chord: [-5, 'sus4'], bass: POST_PUNK_BASS_8, lead: [[0, 12, 6, 0.88], [8, 14, 8, 0.94]] },
    { chord: [0, 'min7'], lead: [[0, 15, 4, 0.92], [4, 12, 4, 0.88], [8, 19, 8, 1.0]] },
    { chord: [-4, 'maj7'], lead: [[0, 15, 4, 0.94], [4, 12, 4, 0.9], [8, 15, 8, 0.98]] },
    { chord: [-2, 'maj'], lead: [[0, 14, 4, 0.96], [4, 17, 4, 1.0], [8, 19, 8, 1.06]] },
    { chord: [-5, 'dom7'], lead: [[0, 16, 4, 1.0], [4, 14, 4, 0.96], [8, 11, 8, 0.98]] },
  ],
  arrangement: [
    { section: 'A', label: 'Bass Intro', energy: 'intro', leadMute: true },
    { section: 'A', label: 'Verse 1', energy: 'verse', leadVoice: 'crystal' },
    { section: 'B', label: 'Pre-Chorus', energy: 'build', leadVoice: 'bell_lead' },
    { section: 'C', label: 'Chorus', energy: 'full', leadVoice: 'crystal' },
    { section: 'A', label: 'Verse 2', energy: 'full', leadVoice: 'flute' },
    { section: 'D', label: 'Bridge', energy: 'breakdown', leadVoice: 'bell_lead', guitarStyle: 'none', arpPattern: 'none' },
    { section: 'C', label: 'Final Chorus', transpose: 2, energy: 'climax', leadVoice: 'brass' },
  ],
};
