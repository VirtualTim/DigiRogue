export const GAME_BACKGROUNDS = {
  title: './src/assets/images/title_digital_world_1797675741593.jpg',
  file_forest: './src/assets/images/biome_file_forest_1797675742980.jpg',
  file_forest_alt: './src/assets/images/biome_file_forest_alt_1797775075153.jpg',
  amber_canyon: './src/assets/images/biome_amber_canyon_1797675742656.jpg',
  frost_server: './src/assets/images/biome_frost_server_1797675742918.jpg',
  volcanic_core: './src/assets/images/biome_volcanic_core_1797675742995.jpg',
  twilight_citadel: './src/assets/images/biome_twilight_citadel_1797675744870.jpg',
  circuit_grid: './src/assets/images/biome_circuit_grid_1797775072640.jpg',
  shadow_abyss: './src/assets/images/biome_shadow_abyss_1797775073873.jpg',
  chrome_foundry: './src/assets/images/biome_chrome_foundry_1797775075481.jpg',
  sky_archive: './src/assets/images/biome_sky_archive_1797775073528.jpg',
  deep_net_sea: './src/assets/images/biome_deep_net_sea_1797775074594.jpg',
  zero_plaza: './src/assets/images/biome_zero_plaza_1797860825085.jpg',
} as const;

export const TAMER_PORTRAITS = {
  Koh: './src/assets/images/tamer_koh_1798274058210.jpg',
  Sayo: './src/assets/images/tamer_sayo_1798274060540.jpg',
  Kaito: './src/assets/images/tamer_kaito_1798274059050.jpg',
  Mirei: './src/assets/images/tamer_mirei_1798274059857.jpg',
  Rina: './src/assets/images/tamer_rina_1798274059293.jpg',
  Takuya: './src/assets/images/tamer_takuya_1798274062263.jpg',
} as const;

export type TamerName = keyof typeof TAMER_PORTRAITS;
