import * as migration_20261201_084046_initial from './20261201_084046_initial';

export const migrations = [
  {
    up: migration_20261201_084046_initial.up,
    down: migration_20261201_084046_initial.down,
    name: '20261201_084046_initial'
  },
];
