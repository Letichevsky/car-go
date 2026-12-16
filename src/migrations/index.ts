import * as migration_20261012_085933_initial from './20261012_085933_initial';
import * as migration_20261110_135758_videos from './20261110_135758_videos';
import * as migration_20261110_211414_service_cover from './20261110_211414_service_cover';
import * as migration_20261110_214933_video_team from './20261110_214933_video_team';
import * as migration_20261112_074056_home_cards_labels from './20261112_074056_home_cards_labels';
import * as migration_20261216_164404_video_poster_thumb from './20261216_164404_video_poster_thumb';

export const migrations = [
  {
    up: migration_20261012_085933_initial.up,
    down: migration_20261012_085933_initial.down,
    name: '20261012_085933_initial',
  },
  {
    up: migration_20261110_135758_videos.up,
    down: migration_20261110_135758_videos.down,
    name: '20261110_135758_videos',
  },
  {
    up: migration_20261110_211414_service_cover.up,
    down: migration_20261110_211414_service_cover.down,
    name: '20261110_211414_service_cover',
  },
  {
    up: migration_20261110_214933_video_team.up,
    down: migration_20261110_214933_video_team.down,
    name: '20261110_214933_video_team',
  },
  {
    up: migration_20261112_074056_home_cards_labels.up,
    down: migration_20261112_074056_home_cards_labels.down,
    name: '20261112_074056_home_cards_labels',
  },
  {
    up: migration_20261216_164404_video_poster_thumb.up,
    down: migration_20261216_164404_video_poster_thumb.down,
    name: '20261216_164404_video_poster_thumb'
  },
];
