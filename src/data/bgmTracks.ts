export {
  BOSS_OSTINATO_A,
  CHORD_INTERVALS,
  FUNK_SYNC_BASS,
  INDUSTRIAL_BASS,
  POST_PUNK_BASS_8,
  WALK_BAR_DESC,
} from './bgm/types';

export type {
  ArrangementBlock,
  ArpPattern,
  BassStyle,
  BgmBar,
  BgmTrack,
  BgmTrackId,
  BlockEnergy,
  BossBassStyle,
  BossRiffStyle,
  ChordQuality,
  DrumStyle,
  GuitarStyle,
  LeadVoice,
  NoteEvent,
  PadStyle,
  SectionKey,
} from './bgm/types';

import { AMBER_CANYON_TRACK } from './bgm/amber_canyon';
import { BOSS_BATTLE_TRACK } from './bgm/boss_battle';
import { CHROME_FOUNDRY_TRACK } from './bgm/chrome_foundry';
import { CIRCUIT_GRID_TRACK } from './bgm/circuit_grid';
import { DATA_NEXUS_TRACK } from './bgm/data_nexus';
import { DEEP_NET_SEA_TRACK } from './bgm/deep_net_sea';
import { FILE_FOREST_TRACK } from './bgm/file_forest';
import { FINAL_BOSS_TRACK } from './bgm/final_boss';
import { FROST_SERVER_TRACK } from './bgm/frost_server';
import { SHADOW_ABYSS_TRACK } from './bgm/shadow_abyss';
import { SKY_ARCHIVE_TRACK } from './bgm/sky_archive';
import { TAMER_BATTLE_TRACK } from './bgm/tamer_battle';
import { TITLE_TRACK } from './bgm/title';
import { TWILIGHT_CITADEL_TRACK } from './bgm/twilight_citadel';
import { BgmTrack, BgmTrackId } from './bgm/types';
import { VACCINE_SANCTUM_TRACK } from './bgm/vaccine_sanctum';
import { VIRUS_CORE_TRACK } from './bgm/virus_core';
import { VOLCANIC_CORE_TRACK } from './bgm/volcanic_core';
import { ZERO_PLAZA_TRACK } from './bgm/zero_plaza';

export const BGM_TRACKS: Record<BgmTrackId, BgmTrack> = {
  title: TITLE_TRACK,
  tamer_battle: TAMER_BATTLE_TRACK,
  boss_battle: BOSS_BATTLE_TRACK,
  final_boss: FINAL_BOSS_TRACK,
  file_forest: FILE_FOREST_TRACK,
  zero_plaza: ZERO_PLAZA_TRACK,
  amber_canyon: AMBER_CANYON_TRACK,
  frost_server: FROST_SERVER_TRACK,
  volcanic_core: VOLCANIC_CORE_TRACK,
  twilight_citadel: TWILIGHT_CITADEL_TRACK,
  circuit_grid: CIRCUIT_GRID_TRACK,
  shadow_abyss: SHADOW_ABYSS_TRACK,
  chrome_foundry: CHROME_FOUNDRY_TRACK,
  sky_archive: SKY_ARCHIVE_TRACK,
  deep_net_sea: DEEP_NET_SEA_TRACK,
  vaccine_sanctum: VACCINE_SANCTUM_TRACK,
  virus_core: VIRUS_CORE_TRACK,
  data_nexus: DATA_NEXUS_TRACK,
};
