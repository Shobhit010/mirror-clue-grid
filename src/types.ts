/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TileType {
  SAFE = 'safe',
  DANGER = 'danger',
  START = 'start',
  END = 'end',
}

export enum MirrorType {
  NONE = 'none',
  HORIZONTAL = 'horizontal',
  VERTICAL = 'vertical',
  BOTH = 'both',
  INVERTED = 'inverted', // Meaning is opposite
}

export interface TileClue {
  value: number | string;
  type: MirrorType;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export interface TileState {
  id: string;
  x: number;
  y: number;
  type: TileType;
  clue?: TileClue;
  isRevealed: boolean;
  isMarked: boolean; // Flagged by user
}

export interface GameLevel {
  id: number;
  gridSize: number;
  dangerRange: [number, number]; // Min/max danger tiles
  allowedMirrorTypes: MirrorType[];
}
