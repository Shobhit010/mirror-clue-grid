/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TileType, MirrorType, TileState, TileClue, GameLevel } from './types';

export const generateLevel = (level: GameLevel): TileState[] => {
  const { gridSize, dangerRange, allowedMirrorTypes } = level;
  const tiles: TileState[] = [];
  const totalTiles = gridSize * gridSize;

  // 1. Initialize grid
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      tiles.push({
        id: `${x}-${y}`,
        x,
        y,
        type: TileType.SAFE,
        isRevealed: false,
        isMarked: false,
      });
    }
  }

  // 2. Place Start and End (edges usually)
  const startIdx = 0;
  const endIdx = totalTiles - 1;
  tiles[startIdx].type = TileType.START;
  tiles[startIdx].isRevealed = true;
  tiles[endIdx].type = TileType.END;

  // 3. Place Danger Tiles (randomly, avoiding start/end and guaranteed path)
  const dangerCount = Math.floor(Math.random() * (dangerRange[1] - dangerRange[0] + 1)) + dangerRange[0];
  let placedDangers = 0;
  
  // Simple path guarantee: for now, we just retry if we block the exit
  while (placedDangers < dangerCount) {
    const randIdx = Math.floor(Math.random() * totalTiles);
    if (randIdx !== startIdx && randIdx !== endIdx && tiles[randIdx].type === TileType.SAFE) {
      // Temporarily set to danger and check path
      tiles[randIdx].type = TileType.DANGER;
      if (hasPath(tiles, startIdx, endIdx, gridSize)) {
        placedDangers++;
      } else {
        // Revert
        tiles[randIdx].type = TileType.SAFE;
      }
    }
  }

  // 4. Calculate Clues
  tiles.forEach((tile, idx) => {
    if (tile.type === TileType.DANGER) return;

    const neighbors = getNeighbors(tiles, tile.x, tile.y, gridSize);
    const dangerNeighbors = neighbors.filter(n => n.type === TileType.DANGER).length;

    // Assign a random mirror type to this tile's clue
    const mirrorType = allowedMirrorTypes[Math.floor(Math.random() * allowedMirrorTypes.length)];
    
    tile.clue = {
      value: dangerNeighbors,
      type: mirrorType,
    };
  });

  return tiles;
};

const hasPath = (tiles: TileState[], startIdx: number, endIdx: number, size: number): boolean => {
  const queue = [startIdx];
  const visited = new Set<number>();
  visited.add(startIdx);

  while (queue.length > 0) {
    const currentIdx = queue.shift()!;
    if (currentIdx === endIdx) return true;

    const current = tiles[currentIdx];
    const neighbors = getNeighbors(tiles, current.x, current.y, size);

    for (const neighbor of neighbors) {
      const nIdx = tiles.indexOf(neighbor);
      if (neighbor.type !== TileType.DANGER && !visited.has(nIdx)) {
        visited.add(nIdx);
        queue.push(nIdx);
      }
    }
  }

  return false;
};

const getNeighbors = (tiles: TileState[], x: number, y: number, size: number): TileState[] => {
  const neighbors: TileState[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        neighbors.push(tiles[ny * size + nx]);
      }
    }
  }
  return neighbors;
};
