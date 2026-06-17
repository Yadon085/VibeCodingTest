/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Hole } from '../types';

export const COURSES: Hole[] = [
  {
    id: 1,
    name: "1番ホール: グリーンバレー / Green Valley",
    par: 3,
    width: 800,
    height: 500,
    tee: { x: 100, y: 250 },
    cup: { x: 700, y: 250, radius: 14 },
    greenRadius: 100,
    bunkers: [
      // Gourd-shaped (瓢箪型) bunker consisting of two overlapping circles
      { id: "h1-b1-1", x: 440, y: 100, radius: 45 },
      { id: "h1-b1-2", x: 495, y: 110, radius: 32 }
    ],
    ponds: [
      // Crescent-shaped (三日月型) water hazard sweep
      { id: "h1-p1-1", x: 470, y: 390, radius: 40 },
      { id: "h1-p1-2", x: 420, y: 415, radius: 45 },
      { id: "h1-p1-3", x: 370, y: 430, radius: 35 }
    ],
    boosters: [
      { id: "h1-d1", x: 260, y: 230, width: 60, height: 40, angle: 0, force: 7.0 } // booster pointing right
    ],
    walls: [
      { id: "h1-w1", x: 390, y: 160, width: 25, height: 50 }, // split wall top
      { id: "h1-w2", x: 390, y: 290, width: 25, height: 50 }  // split wall bottom
    ],
    hint: "真ん中にあるブースター（ダッシュ板）を使うと、障害物を超えて一気に近付けます！"
  },
  {
    id: 2,
    name: "2番ホール: バンカートラップ / Bunker Trap",
    par: 4,
    width: 800,
    height: 500,
    tee: { x: 100, y: 380 },
    cup: { x: 700, y: 120, radius: 12 },
    greenRadius: 85,
    bunkers: [
      // Kidney/crescent shaped sand trap
      { id: "h2-b1-1", x: 230, y: 160, radius: 35 },
      { id: "h2-b1-2", x: 280, y: 190, radius: 45 },
      { id: "h2-b1-3", x: 335, y: 220, radius: 35 },
      // Curved crescent bunker guarding the flag (repositioned downwards to clear the green completely)
      { id: "h2-b2", x: 570, y: 220, radius: 28 },
      { id: "h2-b3", x: 610, y: 245, radius: 24 },
      { id: "h2-b4", x: 655, y: 260, radius: 24 }
    ],
    ponds: [
      // Gourd-shaped (瓢箪型) pond
      { id: "h2-p1-1", x: 480, y: 365, radius: 45 },
      { id: "h2-p1-2", x: 535, y: 385, radius: 32 }
    ],
    boosters: [
      { id: "h2-d1", x: 120, y: 180, width: 50, height: 50, angle: 0, force: 6.0 }, // points right
      { id: "h2-d2", x: 320, y: 380, width: 50, height: 50, angle: 315, force: 7.0 } // points diagonal up-right
    ],
    walls: [
      { id: "h2-w1", x: 460, y: 0, width: 30, height: 240 } // vertical dividing wall
    ],
    hint: "バンカー（砂地）に入るとボールが急減速します。斜め上に向いているブースターを活用しましょう。"
  },
  {
    id: 3,
    name: "3番ホール: ウォータークロス / Water Crossing",
    par: 4,
    width: 800,
    height: 500,
    tee: { x: 100, y: 250 },
    cup: { x: 700, y: 380, radius: 11 },
    greenRadius: 80,
    bunkers: [
      // Gourd-shaped sand hazards
      { id: "h3-b1-1", x: 540, y: 380, radius: 40 },
      { id: "h3-b1-2", x: 585, y: 405, radius: 28 },
      { id: "h3-b2-1", x: 680, y: 245, radius: 32 },
      { id: "h3-b2-2", x: 715, y: 220, radius: 22 }
    ],
    ponds: [
      // A curved river-gap water hazard (crescent/wavy) made with overlapping circular segments
      { id: "h3-p1-1", x: 320, y: 110, radius: 52 },
      { id: "h3-p1-2", x: 360, y: 200, radius: 60 },
      { id: "h3-p1-3", x: 310, y: 310, radius: 56 },
      { id: "h3-p1-4", x: 270, y: 390, radius: 48 }
    ],
    boosters: [
      { id: "h3-d1", x: 200, y: 225, width: 50, height: 50, angle: 0, force: 9.5 }, // mega booster to cross the pond!
      { id: "h3-d2", x: 365, y: 430, width: 50, height: 40, angle: 0, force: 6.0 }, // safe path booster
      { id: "h3-d3", x: 540, y: 80, width: 50, height: 40, angle: 45, force: 7.0 }   // diagonal redirection booster
    ],
    walls: [
      { id: "h3-w1", x: 300, y: 0, width: 180, height: 40 }, // top rock
      { id: "h3-w2", x: 300, y: 460, width: 180, height: 40 }, // bottom rock
      { id: "h3-w3", x: 530, y: 180, width: 25, height: 120 }, // blocker boulder in landing zone to stop direct cup-in shots
      { id: "h3-w4", x: 630, y: 290, width: 170, height: 25 }  // wall dividing upper and lower greens forces a smart bounce or curve
    ],
    hint: "池を飛び越えた直後にガード岩（壁）があります！斜めにバウンドさせるか、上のダッシュ板で回り込みましょう。"
  },
  {
    id: 4,
    name: "4番ホール: ブースト・ハイウェイ / Booster Highway",
    par: 4,
    width: 800,
    height: 500,
    tee: { x: 80, y: 80 },
    cup: { x: 720, y: 420, radius: 10 },
    greenRadius: 70,
    bunkers: [
      // Gourd shape upper-right (repositioned leftwards to clear the green completely)
      { id: "h4-b1-1", x: 615, y: 330, radius: 30 },
      { id: "h4-b1-2", x: 650, y: 310, radius: 22 },
      // Crescent shape bottom-left
      { id: "h4-b2-1", x: 180, y: 400, radius: 40 },
      { id: "h4-b2-2", x: 225, y: 420, radius: 30 },
      { id: "h4-b2-3", x: 140, y: 375, radius: 25 }
    ],
    ponds: [
      // Crescent pond at top
      { id: "h4-p1-1", x: 420, y: 35, radius: 40 },
      { id: "h4-p1-2", x: 460, y: 55, radius: 35 },
      { id: "h4-p1-3", x: 500, y: 85, radius: 30 },
      // Gourd pond in the middle
      { id: "h4-p2-1", x: 380, y: 245, radius: 38 },
      { id: "h4-p2-2", x: 425, y: 265, radius: 26 }
    ],
    boosters: [
      { id: "h4-d1", x: 230, y: 60, width: 50, height: 40, angle: 0, force: 7.0 },   // East booster
      { id: "h4-d2", x: 670, y: 80, width: 40, height: 50, angle: 90, force: 7.5 },  // South booster
      { id: "h4-d3", x: 500, y: 210, width: 50, height: 40, angle: 180, force: 7.0 }, // West booster
      { id: "h4-d4", x: 140, y: 220, width: 40, height: 50, angle: 90, force: 7.0 },  // South booster
      { id: "h4-d5", x: 120, y: 400, width: 50, height: 40, angle: 0, force: 8.5 }   // East booster to Green
    ],
    walls: [
      // Double dividing walls creating an S-shaped fairway
      { id: "h4-w1", x: 0, y: 151, width: 550, height: 25 },
      { id: "h4-w2", x: 250, y: 310, width: 550, height: 25 }
    ],
    hint: "壁に囲まれたS字型のコースです。連続するブースターにうまくボールを乗せると、ピンボールのように滑走します！"
  },
  {
    id: 5,
    name: "5番ホール: アイランドグリーン / Island Green",
    par: 3, // Raised to 3 as requested
    width: 800,
    height: 500,
    tee: { x: 100, y: 250 },
    cup: { x: 660, y: 250, radius: 10 },
    greenRadius: 80,
    bunkers: [
      // Beautiful protective crescent bunker shielding the entrance to island (repositioned to clear the green completely)
      { id: "h5-b1-1", x: 490, y: 250, radius: 35 },
      { id: "h5-b1-2", x: 520, y: 215, radius: 25 },
      { id: "h5-b1-3", x: 520, y: 285, radius: 25 }
    ],
    ponds: [
      // Surrounds the island green almost completely!
      { id: "h5-p1", x: 280, y: 0, width: 150, height: 500 }, // Central trench
      { id: "h5-p2", x: 430, y: 0, width: 370, height: 100 }, // Top sea
      { id: "h5-p3", x: 430, y: 400, width: 370, height: 100 }, // Bottom sea
      { id: "h5-p4", x: 760, y: 100, width: 40, height: 300 } // East edge sea
    ],
    boosters: [
      { id: "h5-d1", x: 180, y: 230, width: 60, height: 40, angle: 0, force: 10.0 } // Mega launcher
    ],
    walls: [
      { id: "h5-w1", x: 280, y: 140, width: 40, height: 25 }, // entrance pillars
      { id: "h5-w2", x: 280, y: 335, width: 40, height: 25 }  // entrance pillars
    ],
    hint: "最終ホール！グリーンが水上に孤立した『アイランドグリーン』です。中央の超高速ブースターを真っ直ぐ狙いましょう！"
  }
];
