import { BiomeId } from '../../types/game';

export type BgmTrackId =
  | 'title'
  | 'tamer_battle'
  | 'boss_battle'
  | 'final_boss'
  | BiomeId;

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus4'
  | 'sus2'
  | 'pow'
  | 'min7'
  | 'maj7'
  | 'dom7';

/** [step 0..15, semitone offset from track rootMidi, duration in 16th steps, optional velocity 0..1.2] */
export type NoteEvent = readonly [number, number, number, number?];

export interface BgmBar {
  /** Chord root (semitones from track rootMidi) + quality */
  chord: readonly [number, ChordQuality];
  /** Primary melody line (offsets in semitones from track rootMidi; +12 = octave up) */
  lead: readonly NoteEvent[];
  /** Optional brass/string counter-line or vocal harmony answer */
  counter?: readonly NoteEvent[];
  /** Optional override bass pattern (steps 0..15, semitone offset from chord root, length) */
  bass?: readonly NoteEvent[];
}

export type LeadVoice = 'brass' | 'square_lead' | 'flute' | 'saw_hero' | 'bell_lead' | 'organ_lead' | 'crystal';
export type BassStyle = 'driving_8' | 'gallop' | 'octave_16' | 'sync_rock' | 'pulse_sub' | 'walking' | 'ostinato_boss' | 'pedal_float';
export type ArpPattern = 'up' | 'down' | 'updown' | 'broken' | 'sparkle' | 'fast16' | 'offbeat' | 'none';
export type DrumStyle = 'adventure' | 'rock' | 'battle_ff6' | 'tribal' | 'cyber' | 'ambient_pulse' | 'industrial' | 'cathedral' | 'final_boss';
export type PadStyle = 'swell' | 'stabs' | 'choir' | 'organ' | 'shimmer' | 'none';

/** Clean/textured guitar identity during Calm (0) and Battle (1) */
export type GuitarStyle =
  | 'post_punk'
  | 'arpeggio_clean'
  | 'chug'
  | 'sync_stab'
  | 'gallop_riff'
  | 'tremolo'
  | 'none';

/** Heavy stereo rhythm-guitar riff layered during Intense (2) and Overdrive (3) */
export type BossRiffStyle =
  | 'gallop'
  | 'sync_drop'
  | 'chug_16'
  | 'tremolo_wall'
  | 'half_time'
  | 'industrial_stomp'
  | 'cathedral_power';

/** Bass groove layered during Intense (2) and Overdrive (3) so each biome keeps its groove */
export type BossBassStyle =
  | 'pedal_8'
  | 'gallop'
  | 'sync_drop'
  | 'octave_drive'
  | 'chug_16'
  | 'walking_drive';

export type SectionKey = 'A' | 'B' | 'C' | 'D' | 'E';
export type BlockEnergy = 'intro' | 'verse' | 'full' | 'breakdown' | 'build' | 'climax';

export interface ArrangementBlock {
  section: SectionKey;
  /** Optional readable role label (Intro, Verse, Pre-Chorus, Chorus, Bridge, Solo, Outro) */
  label?: string;
  /** Semitone shift for classic key-lift modulations */
  transpose?: number;
  /** Optional lead instrument swap for variation across repeats */
  leadVoice?: LeadVoice;
  /** Dynamic layer & drum energy profile */
  energy?: BlockEnergy;
  /** Optional lead octave shift (e.g. -12 or +12) for call-and-response */
  leadOctave?: number;
  /** Optional per-section groove overrides for real verse/chorus/bridge contrast */
  drumStyle?: DrumStyle;
  bassStyle?: BassStyle;
  arpPattern?: ArpPattern;
  guitarStyle?: GuitarStyle;
  padStyle?: PadStyle;
  /** Mute primary lead (great for intros, vamps, and breakdown breathers) */
  leadMute?: boolean;
  /** Play only the counter/harmony line instead of primary lead */
  counterOnly?: boolean;
}

export interface BgmTrack {
  id: BgmTrackId;
  title: string;
  rootMidi: number; // typically C4=60 .. B4=71 for melody anchor
  bpm: number;
  swing?: number; // 0..0.12 subtle groove
  leadVoice: LeadVoice;
  bassStyle: BassStyle;
  arpPattern: ArpPattern;
  arpWave: OscillatorType;
  drumStyle: DrumStyle;
  padStyle: PadStyle;
  guitarStyle?: GuitarStyle;
  bossRiff?: BossRiffStyle;
  bossBass?: BossBassStyle;
  echoWet: number; // 0..0.38 echo depth
  masterGain: number; // 0.6..1.0 track balance
  bassTranspose?: number; // default -24 (2 octaves below lead root)
  /** Multi-block song arrangement with variable-length sections */
  arrangement?: readonly ArrangementBlock[];
  /** Primary theme / Verse (typically 4 or 8 bars) */
  sectionA: readonly BgmBar[];
  /** Secondary section / Pre-Chorus or Counter-Theme (4 or 8 bars) */
  sectionB: readonly BgmBar[];
  /** Chorus / Main Hook (typically 8 bars) or Bridge on legacy tracks */
  sectionC: readonly BgmBar[];
  /** Bridge / Breakdown or Climax (4 or 8 bars) */
  sectionD: readonly BgmBar[];
  /** Optional 5th section: dedicated Bridge, Guitar/Synth Solo, or Final Climax */
  sectionE?: readonly BgmBar[];
}

export const CHORD_INTERVALS: Record<ChordQuality, readonly number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus4: [0, 5, 7],
  sus2: [0, 2, 7],
  pow: [0, 7, 12],
  min7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  dom7: [0, 4, 7, 10],
};

// Reusable expressive bass grooves (offsets from chord root)
export const BOSS_OSTINATO_A: readonly NoteEvent[] = [
  [0, 0, 1], [1, 0, 1], [2, 12, 1], [3, 0, 1],
  [4, 0, 1], [5, 7, 1], [6, 0, 1], [7, 10, 1],
  [8, 0, 1], [9, 0, 1], [10, 12, 1], [11, 0, 1],
  [12, 3, 1], [13, 0, 1], [14, -2, 1], [15, -1, 1],
];

export const POST_PUNK_BASS_8: readonly NoteEvent[] = [
  [0, 0, 2, 1.05], [2, 0, 2, 0.78], [4, 7, 2, 0.92], [6, 0, 2, 0.78],
  [8, 12, 2, 1.0], [10, 7, 2, 0.85], [12, 10, 2, 0.88], [14, 7, 2, 0.8],
];

export const FUNK_SYNC_BASS: readonly NoteEvent[] = [
  [0, 0, 2, 1.04], [3, 0, 1, 0.75], [4, 12, 2, 0.95], [7, 7, 1, 0.72],
  [8, 0, 2, 0.98], [10, 5, 2, 0.86], [12, 7, 2, 0.92], [14, 10, 2, 0.84],
];

export const INDUSTRIAL_BASS: readonly NoteEvent[] = [
  [0, 0, 2, 1.1], [3, 0, 1, 0.82], [6, 0, 2, 0.96], [8, 0, 2, 1.08],
  [10, 7, 1, 0.8], [12, 0, 2, 1.0], [15, -2, 1, 0.84],
];

export const WALK_BAR_DESC: readonly NoteEvent[] = [
  [0, 0, 4, 0.95], [4, -1, 4, 0.84], [8, -2, 4, 0.88], [12, -5, 4, 0.9],
];
