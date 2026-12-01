import * as migration_20261201_084046_initial from './20261201_084046_initial';
import * as migration_20261201_172424_campaign_logo_countdown from './20261201_172424_campaign_logo_countdown';

export const migrations = [
  {
    up: migration_20261201_084046_initial.up,
    down: migration_20261201_084046_initial.down,
    name: '20261201_084046_initial',
  },
  {
    up: migration_20261201_172424_campaign_logo_countdown.up,
    down: migration_20261201_172424_campaign_logo_countdown.down,
    name: '20261201_172424_campaign_logo_countdown'
  },
];
