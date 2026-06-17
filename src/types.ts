/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface CircleObstacle {
  id: string;
  x: number;
  y: number;
  radius: number;
}

export interface RectObstacle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BoosterObstacle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number; // in degrees, e.g. 0 = right, 90 = down, 180 = left, 270 = up
  force: number; // impulse force to apply
}

export interface WallObstacle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Hole {
  id: number;
  name: string;
  par: number;
  width: number; // width of the map playing area
  height: number; // height of the map playing area
  tee: Point;
  cup: Point & { radius: number };
  greenRadius: number; // radius of the smoother green area around the cup
  bunkers: (CircleObstacle | RectObstacle)[];
  ponds: (CircleObstacle | RectObstacle)[];
  boosters: BoosterObstacle[];
  walls: WallObstacle[];
  hasSecret?: boolean;
  hint?: string;
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isRolling: boolean;
  isWaterHazard: boolean;
  isBunker: boolean;
  isJumping: boolean; // True when accelerated by booster over ponds
  inCup: boolean;
  lastShotPos: Point;
}

export interface ShotGuide {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  power: number; // 0 to 100
  angle: number; // in radians
}

export interface Scoreboard {
  [holeId: number]: number; // holeId -> strokes taken
}

export interface GameSettings {
  soundEnabled: boolean;
  guideLines: boolean;
  easyMode: boolean; // if true, makes cup larger or helps with aiming
}

export interface GolfHistoryRecord {
  id: string;
  totalStrokes: number;
  scoreDiff: number;
  date: string;
}

