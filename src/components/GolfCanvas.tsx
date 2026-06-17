/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Hole, BallState, ShotGuide, Point, GameSettings, Scoreboard } from '../types';
import { sounds } from './SoundEffects';

interface GolfCanvasProps {
  hole: Hole;
  settings: GameSettings;
  onStroke: (strokeCount: number) => void;
  onCupIn: (finalStrokes: number) => void;
  resetTrigger: number;
  allHoles: Hole[];
  scoreboard: Scoreboard;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  type: 'dust' | 'splash' | 'star' | 'booster';
}

export const GolfCanvas: React.FC<GolfCanvasProps> = ({
  hole,
  settings,
  onStroke,
  onCupIn,
  resetTrigger,
  allHoles,
  scoreboard,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Ball State
  const [ball, setBall] = useState<BallState>({
    x: hole.tee.x,
    y: hole.tee.y,
    vx: 0,
    vy: 0,
    radius: 7,
    isRolling: false,
    isWaterHazard: false,
    isBunker: false,
    isJumping: false,
    inCup: false,
    lastShotPos: { ...hole.tee },
  });

  // Stroke counts for this specific play session
  const strokesRef = useRef<number>(0);

  // Dragging / Aiming Guide State
  const [guide, setGuide] = useState<ShotGuide>({
    active: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    power: 0,
    angle: 0,
  });

  // Particles array
  const particlesRef = useRef<Particle[]>([]);
  
  // Keep track of state inside refs for physics loop to avoid closure capture
  const ballRef = useRef<BallState>({
    x: hole.tee.x,
    y: hole.tee.y,
    vx: 0,
    vy: 0,
    radius: 7,
    isRolling: false,
    isWaterHazard: false,
    isBunker: false,
    isJumping: false,
    inCup: false,
    lastShotPos: { ...hole.tee },
  });

  // Track booster state to play booster sound only ONCE upon entry
  const wasOnBoosterRef = useRef<{ [key: string]: boolean }>({});

  // Local reactive strokes state for the live score HUD
  const [localStrokes, setLocalStrokes] = useState<number>(0);

  // Reset ball position if hole changes or reset triggers
  useEffect(() => {
    const freshBall: BallState = {
      x: hole.tee.x,
      y: hole.tee.y,
      vx: 0,
      vy: 0,
      radius: 7,
      isRolling: false,
      isWaterHazard: false,
      isBunker: false,
      isJumping: false,
      inCup: false,
      lastShotPos: { ...hole.tee },
    };
    setBall(freshBall);
    ballRef.current = freshBall;
    strokesRef.current = 0;
    setLocalStrokes(0);
    particlesRef.current = [];
    wasOnBoosterRef.current = {};
    onStroke(0);
  }, [hole.id, resetTrigger]);

  // Handle resizing to make the canvas fit nicely and stay sharp
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      // Maintain a fixed aspect ratio matching hole dimensions (800x500)
      const targetWidth = hole.width;
      const targetHeight = hole.height;
      const containerWidth = container.clientWidth;
      const scale = containerWidth / targetWidth;

      canvas.style.width = `${containerWidth}px`;
      canvas.style.height = `${containerWidth * (targetHeight / targetWidth)}px`;
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [hole.width, hole.height]);

  // Create splash particles
  const triggerSplashParticles = (x: number, y: number) => {
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: `hsl(${190 + Math.random() * 30}, 85%, ${50 + Math.random() * 20}%)`,
        size: 3 + Math.random() * 4,
        alpha: 1,
        decay: 0.02 + Math.random() * 0.03,
        type: 'splash',
      });
    }
  };

  // Create gold star confetti particles on Cup In
  const triggerCupInParticles = (x: number, y: number) => {
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: `hsl(${Math.random() * 360}, 95%, 60%)`,
        size: 4 + Math.random() * 5,
        alpha: 1,
        decay: 0.01 + Math.random() * 0.015,
        type: 'star',
      });
    }
  };

  // Particles drawing & updates
  const updateAndDrawParticles = (ctx: CanvasRenderingContext2D) => {
    const particles = particlesRef.current;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.type === 'dust') {
        p.vx *= 0.95;
        p.vy *= 0.95;
      } else if (p.type === 'splash') {
        p.vy += 0.1; // gravity for splash
      } else if (p.type === 'star') {
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.vy += 0.02; // weak gravity
      }

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.type === 'star') {
        // Draw star shape or little rotated square
        ctx.translate(p.x, p.y);
        ctx.rotate(p.alpha * 10);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // Main game physics loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasWidth = hole.width;
    const canvasHeight = hole.height;

    // Set high-DPI scaling
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const gameTick = () => {
      const b = ballRef.current;

      if (b.inCup) {
        // Keep rendering loop going for nice particles when cup-in achieved
        render(ctx);
        animId = requestAnimationFrame(gameTick);
        return;
      }

      let nextX = b.x + b.vx;
      let nextY = b.y + b.vy;

      let speedSquared = b.vx * b.vx + b.vy * b.vy;
      let speed = Math.sqrt(speedSquared);

      // Maintain or expire jump state based on speed threshold
      if (b.isJumping && speed < 4.5) {
        b.isJumping = false;
      }

      // Determine surface friction and status flags
      let friction = 0.978; // normal fairway friction
      let insideBunker = false;
      let insidePond = false;

      // Check distance to cup (smooth green area)
      const distToCup = Math.hypot(nextX - hole.cup.x, nextY - hole.cup.y);
      if (distToCup <= hole.greenRadius) {
        friction = 0.985; // Putting green has smoother roll (lower friction)
      }

      // Check Bunkers (circular & rectangle)
      for (const bunker of hole.bunkers) {
        if ('radius' in bunker) {
          // Circular
          if (Math.hypot(nextX - bunker.x, nextY - bunker.y) < bunker.radius) {
            insideBunker = true;
          }
        } else {
          // Rectangular
          if (
            nextX >= bunker.x &&
            nextX <= bunker.x + bunker.width &&
            nextY >= bunker.y &&
            nextY <= bunker.y + bunker.height
          ) {
            insideBunker = true;
          }
        }
      }

      // If jumping, ignore bunker effects completely
      if (b.isJumping) {
        insideBunker = false;
      }

      // Apply bunker penalties (sand reduces speed drastically)
      if (insideBunker) {
        friction = 0.82; // extreme friction
        if (!b.isBunker && speed > 0.5) {
          sounds.playBunker();
          // Add sand dust flying
          for (let i = 0; i < 5; i++) {
            particlesRef.current.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 2,
              color: '#d2b48c',
              size: 2 + Math.random() * 3,
              alpha: 0.8,
              decay: 0.05,
              type: 'dust',
            });
          }
        }
      }
      b.isBunker = insideBunker;

      // Check Ponds (circular & rectangle)
      for (const pond of hole.ponds) {
        if ('radius' in pond) {
          if (Math.hypot(nextX - pond.x, nextY - pond.y) < pond.radius) {
            insidePond = true;
          }
        } else {
          if (
            nextX >= pond.x &&
            nextX <= pond.x + pond.width &&
            nextY >= pond.y &&
            nextY <= pond.y + pond.height
          ) {
            insidePond = true;
          }
        }
      }

      // If ball speed slows down inside pond OR immediately enters deep water
      // In our game, going into water instantly triggers splash for responsive penalty feel!
      // Skip if ball is currently flying in a jump state
      if (insidePond && !b.isWaterHazard && !b.isJumping) {
        // Trigger splash!
        sounds.playSplash();
        triggerSplashParticles(b.x, b.y);
        
        b.vx = 0;
        b.vy = 0;
        b.isWaterHazard = true;
        
        // Add +1 stroke penalty
        strokesRef.current += 1;
        setLocalStrokes(strokesRef.current);
        onStroke(strokesRef.current);

        // Respawn sequence (delay ball reset slightly for satisfying visual ripple feedback)
        setTimeout(() => {
          ballRef.current = {
            ...b,
            x: b.lastShotPos.x,
            y: b.lastShotPos.y,
            vx: 0,
            vy: 0,
            isWaterHazard: false,
            isRolling: false,
          };
          setBall({ ...ballRef.current });
        }, 1200);
      }

      // Check Boosters (speed pads)
      const currentOnBoosters: { [key: string]: boolean } = {};
      for (const booster of hole.boosters) {
        if (
          nextX >= booster.x &&
          nextX <= booster.x + booster.width &&
          nextY >= booster.y &&
          nextY <= booster.y + booster.height
        ) {
          currentOnBoosters[booster.id] = true;
          
          const angleRad = (booster.angle * Math.PI) / 180;
          
          // Enter jump state on booster dash
          b.isJumping = true;

          // If this is the initial tick entering the booster, calculate beautiful inertia combination
          if (!wasOnBoosterRef.current[booster.id]) {
            sounds.playBooster();
            
            // Previous inertia components (retain 45% of old speed vector)
            const prevVx = b.vx;
            const prevVy = b.vy;
            
            // Core booster velocity vector (apply booster force scaled nicely)
            const boostVx = Math.cos(angleRad) * booster.force * 1.2;
            const boostVy = Math.sin(angleRad) * booster.force * 1.2;
            
            // Combine previous inertia + booster force vector
            b.vx = prevVx * 0.45 + boostVx;
            b.vy = prevVy * 0.45 + boostVy;
            
            // Cap to realistic booster limits to avoid breakaways
            const finalSpeed = Math.hypot(b.vx, b.vy);
            const maxSpeed = Math.max(booster.force * 1.9, 16);
            if (finalSpeed > maxSpeed) {
              b.vx = (b.vx / finalSpeed) * maxSpeed;
              b.vy = (b.vy / finalSpeed) * maxSpeed;
            }

            // Emit speed lines particles
            for (let i = 0; i < 15; i++) {
              particlesRef.current.push({
                x: booster.x + Math.random() * booster.width,
                y: booster.y + Math.random() * booster.height,
                vx: Math.cos(angleRad) * (4 + Math.random() * 4),
                vy: Math.sin(angleRad) * (4 + Math.random() * 4),
                color: '#effd3e',
                size: 1.5 + Math.random() * 2,
                alpha: 0.9,
                decay: 0.04,
                type: 'booster',
              });
            }
          } else {
            // Already rolling on the booster, ensure it maintains at least standard booster speed
            const speedNow = Math.hypot(b.vx, b.vy);
            if (speedNow < booster.force * 0.9) {
              b.vx = Math.cos(angleRad) * booster.force;
              b.vy = Math.sin(angleRad) * booster.force;
            }
          }
        }
      }
      wasOnBoosterRef.current = currentOnBoosters;

      // Physics integration if not in water
      if (!b.isWaterHazard) {
        b.x = nextX;
        b.y = nextY;

        // Apply friction decay
        b.vx *= friction;
        b.vy *= friction;

        // If speed becomes negligible, complete halt to prevent infinite floating
        if (Math.abs(b.vx) < 0.06 && Math.abs(b.vy) < 0.06) {
          b.vx = 0;
          b.vy = 0;
          b.isRolling = false;
        } else {
          b.isRolling = true;
          // Emit nice wind line trail particles if jumping
          if (b.isJumping && Math.random() < 0.5) {
            particlesRef.current.push({
              x: b.x,
              y: b.y,
              vx: -b.vx * 0.2 + (Math.random() - 0.5) * 0.5,
              vy: -b.vy * 0.2 + (Math.random() - 0.5) * 0.5,
              color: 'rgba(234, 179, 8, 0.85)', // beautiful yellow booster tails
              size: 2.5 + Math.random() * 2,
              alpha: 0.9,
              decay: 0.05,
              type: 'dust',
            });
            // White wind streaks
            particlesRef.current.push({
              x: b.x + (Math.random() - 0.5) * 6,
              y: b.y + (Math.random() - 0.5) * 6,
              vx: -b.vx * 0.15,
              vy: -b.vy * 0.15,
              color: 'rgba(255, 255, 255, 0.75)',
              size: 1.5,
              alpha: 0.8,
              decay: 0.06,
              type: 'dust',
            });
          }

          // Emit a few rolling dust particles occasionally if speed is fast and not jumping
          if (!b.isJumping && speed > 1.8 && Math.random() < 0.2) {
            particlesRef.current.push({
              x: b.x,
              y: b.y + 2,
              vx: -b.vx * 0.2 + (Math.random() - 0.5) * 0.5,
              vy: -b.vy * 0.2 + (Math.random() - 0.5) * 0.5,
              color: insideBunker ? '#dfc29a' : 'rgba(255, 255, 255, 0.45)',
              size: insideBunker ? 3 : 1.5,
              alpha: 0.7,
              decay: 0.04,
              type: 'dust',
            });
          }
        }

        // --- Collision with Outer Boundaries (rebound reflection reduced to 0.38 so they absorb more speed) ---
        const bounceDamping = 0.38;
        if (b.x - b.radius < 0) {
          b.x = b.radius;
          b.vx = -b.vx * bounceDamping;
          if (Math.abs(b.vx) > 0.4) sounds.playBounce();
        } else if (b.x + b.radius > canvasWidth) {
          b.x = canvasWidth - b.radius;
          b.vx = -b.vx * bounceDamping;
          if (Math.abs(b.vx) > 0.4) sounds.playBounce();
        }

        if (b.y - b.radius < 0) {
          b.y = b.radius;
          b.vy = -b.vy * bounceDamping;
          if (Math.abs(b.vy) > 0.4) sounds.playBounce();
        } else if (b.y + b.radius > canvasHeight) {
          b.y = canvasHeight - b.radius;
          b.vy = -b.vy * bounceDamping;
          if (Math.abs(b.vy) > 0.4) sounds.playBounce();
        }

        // --- Collision with Wall Obstacles (AABB vs Circle) ---
        for (const wall of hole.walls) {
          const closestX = Math.max(wall.x, Math.min(b.x, wall.x + wall.width));
          const closestY = Math.max(wall.y, Math.min(b.y, wall.y + wall.height));

          const distX = b.x - closestX;
          const dY = b.y - closestY;
          const dist = Math.hypot(distX, dY);

          if (dist < b.radius) {
            // Collision detected! Push ball back outside the wall card and reflect velocity
            const overlap = b.radius - dist;
            
            // Determine side of collision by examining vector
            const axisX = dist > 0 ? distX / dist : 0;
            const axisY = dist > 0 ? dY / dist : -1;

            b.x += axisX * (overlap + 0.1);
            b.y += axisY * (overlap + 0.1);

            // Refine velocities and clear jump state upon impact
            b.isJumping = false;

            // Reflect velocity along normal
            const dotProduct = b.vx * axisX + b.vy * axisY;
            b.vx = (b.vx - 2 * dotProduct * axisX) * bounceDamping;
            b.vy = (b.vy - 2 * dotProduct * axisY) * bounceDamping;

            if (Math.abs(dotProduct) > 0.3) {
              sounds.playBounce();
            }
          }
        }

        // --- Cup-In Detection ---
        const distCup = Math.hypot(b.x - hole.cup.x, b.y - hole.cup.y);
        // The ball centers the cup. The tolerance should match the cup radius minus a small fraction of ball radius
        if (distCup < hole.cup.radius + 1) {
          // Realism check: if speed is too fast, the ball rolls right over the cup!
          const cupInSpeedMax = settings.easyMode ? 4.9 : 3.6;
          if (speed < cupInSpeedMax) {
            // Success! Sinks into cup
            b.vx = 0;
            b.vy = 0;
            b.x = hole.cup.x;
            b.y = hole.cup.y;
            b.inCup = true;
            b.isRolling = false;
            
            sounds.playCupIn();
            triggerCupInParticles(hole.cup.x, hole.cup.y);

            // Report the final strokes count to parent orchestrator
            setTimeout(() => {
              onCupIn(strokesRef.current);
            }, 1800);
          } else {
            // Deflect Slightly (simulates rolling through the edge of the hole)
            const angleFromCup = Math.atan2(b.y - hole.cup.y, b.x - hole.cup.x);
            b.vx += Math.cos(angleFromCup) * 0.4;
            b.vy += Math.sin(angleFromCup) * 0.4;
          }
        }
      }

      setBall({ ...b });
      render(ctx);
      animId = requestAnimationFrame(gameTick);
    };

    // Bootstrap first tick
    animId = requestAnimationFrame(gameTick);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [hole.id, settings.easyMode, settings.guideLines, hole.width, hole.height]);

  // Main Canvas Rendering Logic
  const render = (ctx: CanvasRenderingContext2D) => {
    const w = hole.width;
    const h = hole.height;

    // Clear background (outer grass color)
    ctx.fillStyle = '#1e3a1e'; // forest green
    ctx.fillRect(0, 0, w, h);

    // 1. Draw Fairway turf (Inner golf green area with nice light-green gradient)
    const fairwayGrad = ctx.createRadialGradient(w/2, h/2, 100, w/2, h/2, Math.max(w, h));
    fairwayGrad.addColorStop(0, '#3b7a3b');
    fairwayGrad.addColorStop(1, '#2c5e2c');
    ctx.fillStyle = fairwayGrad;
    ctx.beginPath();
    ctx.roundRect(15, 15, w - 30, h - 30, 24);
    ctx.fill();

    // Subtle grass grid pattern for visual depth
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 30; x < w - 30; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 15);
      ctx.lineTo(x, h - 15);
      ctx.stroke();
    }
    for (let y = 30; y < h - 30; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(15, y);
      ctx.lineTo(w - 15, y);
      ctx.stroke();
    }

    // 3. Draw Bunkers (Sand traps) as a single unified complex shape!
    if (hole.bunkers.length > 0) {
      // Pass 1: Draw sand-colored borders (strokes) first
      ctx.save();
      ctx.strokeStyle = '#e1cd90';
      ctx.lineWidth = 5.0; // thicker border
      ctx.beginPath();
      for (const bunker of hole.bunkers) {
        if ('radius' in bunker) {
          ctx.moveTo(bunker.x + bunker.radius, bunker.y);
          ctx.arc(bunker.x, bunker.y, bunker.radius, 0, Math.PI * 2);
        } else {
          ctx.moveTo(bunker.x, bunker.y);
          ctx.roundRect(bunker.x, bunker.y, bunker.width, bunker.height, 12);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Pass 2: Draw card fill with shadow.
      ctx.save();
      ctx.fillStyle = '#f3e5ab'; // warm beach sand yellow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.beginPath();
      for (const bunker of hole.bunkers) {
        if ('radius' in bunker) {
          // Slightly smaller radius to align cleanly on top of the border
          ctx.moveTo(bunker.x + bunker.radius - 1, bunker.y);
          ctx.arc(bunker.x, bunker.y, bunker.radius - 1, 0, Math.PI * 2);
        } else {
          ctx.moveTo(bunker.x + 1, bunker.y + 1);
          ctx.roundRect(bunker.x + 1, bunker.y + 1, bunker.width - 2, bunker.height - 2, 11);
        }
      }
      ctx.fill();
      ctx.restore();

      // Draw standard inner soft textures or ripples so it looks like beautiful raked sand
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 205, 144, 0.55)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 8]);
      ctx.beginPath();
      for (const bunker of hole.bunkers) {
        if ('radius' in bunker) {
          ctx.moveTo(bunker.x + Math.max(5, bunker.radius - 15), bunker.y);
          ctx.arc(bunker.x, bunker.y, Math.max(5, bunker.radius - 15), 0, Math.PI * 2);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 4. Draw Ponds (Water hazard) as a single unified complex shape!
    if (hole.ponds.length > 0) {
      const waveOffset = 0;

      // Pass 1: Draw high-contrast water boundary (stroke) first
      ctx.save();
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.7)'; // soft light-blue glowing boundary
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (const pond of hole.ponds) {
        if ('radius' in pond) {
          ctx.moveTo(pond.x + pond.radius + waveOffset, pond.y);
          ctx.arc(pond.x, pond.y, pond.radius + waveOffset, 0, Math.PI * 2);
        } else {
          ctx.moveTo(pond.x - waveOffset/2, pond.y - waveOffset/2);
          ctx.roundRect(pond.x - waveOffset/2, pond.y - waveOffset/2, pond.width + waveOffset, pond.height + waveOffset, 16);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Pass 2: Draw unified blue gradient water fill with shadow
      ctx.save();
      const pGrad = ctx.createLinearGradient(100, 100, 700, 400);
      pGrad.addColorStop(0, '#1d4ed8'); // deep radiant blue
      pGrad.addColorStop(1, '#1e3a8a'); // very deep water
      
      ctx.fillStyle = pGrad;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      
      ctx.beginPath();
      for (const pond of hole.ponds) {
        if ('radius' in pond) {
          ctx.moveTo(pond.x + pond.radius + waveOffset - 1, pond.y);
          ctx.arc(pond.x, pond.y, pond.radius + waveOffset - 1, 0, Math.PI * 2);
        } else {
          ctx.moveTo(pond.x - waveOffset/2 + 1, pond.y - waveOffset/2 + 1);
          ctx.roundRect(pond.x - waveOffset/2 + 1, pond.y - waveOffset/2 + 1, pond.width + waveOffset - 2, pond.height + waveOffset - 2, 15);
        }
      }
      ctx.fill();
      ctx.restore();
    }

    // 5. Draw Boosters (Dash pads)
    const pulseIntensity = (Math.sin(Date.now() / 100) + 1) / 2; // quick blinking pulse
    for (const booster of hole.boosters) {
      ctx.save();
      // Draw booster base plate
      ctx.fillStyle = '#111827'; // Dark tech carbon plate
      ctx.strokeStyle = '#eab308'; // glowing yellow border
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(booster.x, booster.y, booster.width, booster.height, 8);
      ctx.fill();
      ctx.stroke();

      // Draw neon moving chevron arrows
      ctx.translate(booster.x + booster.width/2, booster.y + booster.height/2);
      ctx.rotate((booster.angle * Math.PI) / 180);

      // Blinking yellow chevron arrows
      ctx.fillStyle = `rgba(234, 179, 8, ${0.45 + pulseIntensity * 0.55})`;
      
      const arrowSpacing = 14;
      for (let offset = -1; offset <= 1; offset++) {
        ctx.beginPath();
        const ax = offset * arrowSpacing + (pulseIntensity * 3 - 1.5);
        ctx.moveTo(ax - 6, -10);
        ctx.lineTo(ax + 4, 0);
        ctx.lineTo(ax - 6, 10);
        ctx.lineTo(ax - 2, 10);
        ctx.lineTo(ax + 8, 0);
        ctx.lineTo(ax - 2, -10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Draw Teeing Ground (Start position indicator)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hole.tee.x, hole.tee.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Tiny Tee Marker pin
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(hole.tee.x, hole.tee.y, 4, 0, Math.PI * 2);
    ctx.fill();

    // 7. Draw Walls (Boulders/Stone boundaries)
    for (const wall of hole.walls) {
      ctx.save();
      ctx.fillStyle = '#4b5563'; // cool gray dark boulder
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 3;
      
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 5;

      ctx.beginPath();
      ctx.roundRect(wall.x, wall.y, wall.width, wall.height, 6);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // Stone joints/cracks texture drawing
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wall.x + wall.width * 0.35, wall.y);
      ctx.lineTo(wall.x + wall.width * 0.35, wall.y + wall.height);
      ctx.moveTo(wall.x, wall.y + wall.height * 0.45);
      ctx.lineTo(wall.x + wall.width * 0.35, wall.y + wall.height * 0.45);
      ctx.moveTo(wall.x + wall.width * 0.35, wall.y + wall.height * 0.75);
      ctx.lineTo(wall.x + wall.width, wall.y + wall.height * 0.75);
      ctx.stroke();
    }

    // 8. Draw Cup (Hole)
    ctx.fillStyle = '#0f172a'; // hollow pit visual
    ctx.beginPath();
    ctx.arc(hole.cup.x, hole.cup.y, hole.cup.radius, 0, Math.PI * 2);
    ctx.fill();

    // Tiny thin metallic cup edge rim
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(hole.cup.x, hole.cup.y, hole.cup.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Draw Flagstick in the Cup
    ctx.strokeStyle = '#f1f5f9'; // white steel pole
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hole.cup.x, hole.cup.y);
    ctx.lineTo(hole.cup.x, hole.cup.y - 35);
    ctx.stroke();

    // Red flag triangle swinging nicely in wind
    const windBlow = Math.sin(Date.now() / 180) * 4;
    ctx.fillStyle = '#ef4444'; // brilliant red flag
    ctx.beginPath();
    ctx.moveTo(hole.cup.x, hole.cup.y - 35);
    ctx.lineTo(hole.cup.x - 20 + windBlow/2, hole.cup.y - 27 + windBlow/4);
    ctx.lineTo(hole.cup.x, hole.cup.y - 20);
    ctx.closePath();
    ctx.fill();

    // 9. Draw Particle Effects
    updateAndDrawParticles(ctx);

    // 10. Draw Golf Ball
    const b = ballRef.current;
    if (!b.isWaterHazard) {
      ctx.save();
      
      if (b.inCup) {
        // Draw the ball fading/sinking into the cup
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Handle jump visual elevation
        const displayRadius = b.isJumping ? b.radius * 1.35 : b.radius;
        const shadowBlurSize = b.isJumping ? 9 : (b.isRolling ? 4 : 2);
        const shadowYOffset = b.isJumping ? 13 : (b.isRolling ? 3 : 1.5);

        // Draw sleek drop shadow under active roll, offset more on air/jump state
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = shadowBlurSize;
        ctx.shadowOffsetY = shadowYOffset;

        // Dimpled golf ball gradient
        const ballGrad = ctx.createRadialGradient(b.x - 1.5, b.y - (b.isJumping ? 3.5 : 1.5), 0.5, b.x, b.y, displayRadius);
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.7, '#f8fafc');
        ballGrad.addColorStop(1, '#cbd5e1'); // soft shade on bottom edge

        ctx.fillStyle = ballGrad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, displayRadius, 0, Math.PI * 2);
        ctx.fill();

        // Overlay light golf pattern dimples (subtle crossed dots)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.beginPath();
        const dimpleOffset = b.isJumping ? 3 : 2;
        ctx.arc(b.x - dimpleOffset, b.y, 1, 0, Math.PI * 2);
        ctx.arc(b.x + dimpleOffset, b.y, 1, 0, Math.PI * 2);
        ctx.arc(b.x, b.y - dimpleOffset, 1, 0, Math.PI * 2);
        ctx.arc(b.x, b.y + dimpleOffset, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 11. Draw Drag-to-Aim vector graphics (Sling and Power Guides)
    if (guide.active) {
      // Pull amount details
      const dx = guide.currentX - guide.startX;
      const dy = guide.currentY - guide.startY;
      const dist = Math.hypot(dx, dy);

      if (dist > 3) {
        // Maximum drag cap visualization (120px)
        const capDistance = Math.min(dist, 120);
        const ratio = capDistance / 120;
        const angle = Math.atan2(dy, dx);

        // Calculate aim point (opposite of pull distance)
        const aimSpeedScale = settings.easyMode ? 0.17 : 0.145;
        const powerImpact = capDistance * aimSpeedScale;
        const forwardAngle = angle + Math.PI;

        ctx.save();

        // 11a. Draw target direction dial (Compass assistance)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        // Inner radius circles to help measure pull intensity visually 
        ctx.arc(b.x, b.y, 40, 0, Math.PI * 2);
        ctx.arc(b.x, b.y, 80, 0, Math.PI * 2);
        ctx.arc(b.x, b.y, 120, 0, Math.PI * 2);
        ctx.stroke();

        // Highlight active aiming arc sector (thin trailing wedge showing general aim angle)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, 120, forwardAngle - 0.2, forwardAngle + 0.2);
        ctx.closePath();
        ctx.fill();

        // Render dragging elastic string (backward pull)
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + ratio * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + Math.cos(angle) * capDistance, b.y + Math.sin(angle) * capDistance);
        ctx.stroke();
        ctx.setLineDash([]);

        // Render anchor touch drag handle
        ctx.fillStyle = `rgba(255, 255, 255, 0.2)`;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(angle) * capDistance, b.y + Math.sin(angle) * capDistance, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Render precise aiming arrow (pointing forward, opposite of drag)
        const arrowLength = 35 + ratio * 85;

        // Dynamic gradient for power arrow (Cyan [180 deg] -> Neon Yellow -> Orange -> Red)
        // Cyan and bright yellow look spectacular and clear on green glass!
        const hue = 180 - ratio * 180;
        const arrowColor = `hsl(${hue}, 100%, 55%)`;

        const ax = b.x + Math.cos(forwardAngle) * arrowLength;
        const ay = b.y + Math.sin(forwardAngle) * arrowLength;
        const arrowTipAngle1 = forwardAngle + 2.5; 
        const arrowTipAngle2 = forwardAngle - 2.5;
        const tipSize = 11 + ratio * 5.5;

        // すべての進行方向矢印（シャドウ・アウトライン・コアカラー）をネストなしで安全に描画
        ctx.save();
        
        // 1. 周辺をくっきりと見せるための暗いソフトシャドウ
        ctx.shadowColor = 'rgba(15, 23, 42, 0.5)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1.5;

        // 2. 超高コントラストのアウトライン（黒ブチ）
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.lineWidth = 3.5 + ratio * 3 + 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(ax, ay);
        ctx.stroke();

        // 黒ブチの矢尻
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + Math.cos(arrowTipAngle1) * (tipSize + 2.5), ay + Math.sin(arrowTipAngle1) * (tipSize + 2.5));
        ctx.lineTo(ax + Math.cos(arrowTipAngle2) * (tipSize + 2.5), ay + Math.sin(arrowTipAngle2) * (tipSize + 2.5));
        ctx.closePath();
        ctx.fill();

        // 3. シャドウ効果をクリアして、中央の鮮明なネオンカラーを描画（にじみを防止）
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // コア矢軸の描画
        ctx.strokeStyle = arrowColor;
        ctx.lineWidth = 3.5 + ratio * 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(ax, ay);
        ctx.stroke();

        // コア矢尻の描画
        ctx.fillStyle = arrowColor;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + Math.cos(arrowTipAngle1) * tipSize, ay + Math.sin(arrowTipAngle1) * tipSize);
        ctx.lineTo(ax + Math.cos(arrowTipAngle2) * tipSize, ay + Math.sin(arrowTipAngle2) * tipSize);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        // Primary highly-visible flight trajectory guideline (always at least 150px to make line angle instantly recognizable, 380px if setting is ON)
        const trajectoryLength = settings.guideLines ? 380 : 150;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.4 + ratio * 0.45})`;
        ctx.lineWidth = settings.guideLines ? 3.5 : 1.8;
        ctx.setLineDash([6, 6]);
        ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + Math.cos(forwardAngle) * trajectoryLength, b.y + Math.sin(forwardAngle) * trajectoryLength);
        ctx.stroke();
        ctx.restore();

        // Draw helper target-beads along prediction trajectory to show exact course alignment
        const beadCount = settings.guideLines ? 11 : 5;
        const beadSpacing = trajectoryLength / beadCount;
        for (let i = 1; i <= beadCount; i++) {
          const px = b.x + Math.cos(forwardAngle) * (i * beadSpacing);
          const py = b.y + Math.sin(forwardAngle) * (i * beadSpacing);
          // Only draw if within bounds
          if (px > 0 && px < w && py > 0 && py < h) {
            ctx.save();
            ctx.fillStyle = arrowColor;
            ctx.shadowColor = arrowColor;
            ctx.shadowBlur = 6;
            ctx.globalAlpha = (1 - (i / (beadCount + 1))) * (0.4 + ratio * 0.6);
            ctx.beginPath();
            ctx.arc(px, py, 3.8 - (i * 0.16), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Draw Floating Text box detailing launched power percent and directional degrees near drag
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 2;

        // Draw dark translucent pill behind power label
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        const textLabel = `パワー: ${guide.power}%`;
        ctx.beginPath();
        ctx.roundRect(b.x - 50, b.y - 35, 100, 18, 5);
        ctx.fill();

        ctx.fillStyle = arrowColor;
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(textLabel, b.x, b.y - 22);

        // Draw degrees/direction assist below the ball
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        const angleDeg = Math.round((forwardAngle * 180 / Math.PI + 360) % 360);
        ctx.fillText(`飛ぶ方向 ➔ ${angleDeg}°`, b.x, b.y + 24);

        ctx.restore();

        ctx.restore();
      }
    }
  };

  // --- Interaction Event handlers (Mouse & Touch) ---
  const getCanvasLocalCoords = (clientX: number, clientY: number): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const styleWidth = parseFloat(canvas.style.width);
    const styleHeight = parseFloat(canvas.style.height);

    // Scaling ratio of layout dimensions back to coordinate dimensions
    const scaleX = hole.width / rect.width;
    const scaleY = hole.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startShotDrag = (clientX: number, clientY: number) => {
    const b = ballRef.current;
    if (b.isRolling || b.isWaterHazard || b.inCup) return;

    const clickPos = getCanvasLocalCoords(clientX, clientY);
    // Expand hit area slightly to 40px for touch/clicks comfort
    const distToBall = Math.hypot(clickPos.x - b.x, clickPos.y - b.y);
    if (distToBall < 38) {
      setGuide({
        active: true,
        startX: b.x,
        startY: b.y,
        currentX: b.x,
        currentY: b.y,
        power: 0,
        angle: 0,
      });
      // Try to initialize sounds pool safely on user tap
      sounds.setEnabled(settings.soundEnabled);
    }
  };

  const moveShotDrag = (clientX: number, clientY: number) => {
    if (!guide.active) return;

    const b = ballRef.current;
    const curPos = getCanvasLocalCoords(clientX, clientY);

    const dx = curPos.x - guide.startX;
    const dy = curPos.y - guide.startY;
    const dist = Math.hypot(dx, dy);

    const cappedDist = Math.min(dist, 120);
    const powerPercent = Math.round((cappedDist / 120) * 100);
    const angle = Math.atan2(dy, dx);

    setGuide((prev) => ({
      ...prev,
      currentX: guide.startX + Math.cos(angle) * cappedDist,
      currentY: guide.startY + Math.sin(angle) * cappedDist,
      power: powerPercent,
      angle: angle,
    }));
  };

  const endShotDrag = () => {
    if (!guide.active) return;

    const b = ballRef.current;
    const dx = guide.currentX - guide.startX;
    const dy = guide.currentY - guide.startY;
    const dist = Math.hypot(dx, dy);

    setGuide({
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      power: 0,
      angle: 0,
    });

    // Make shot if drag is sufficient (prevent accidental micro taps triggering a shot)
    if (dist > 8) {
      const cappedDist = Math.min(dist, 120);
      const angle = Math.atan2(dy, dx);

      // Aim is opposite of pull vector direction
      const launchAngle = angle + Math.PI;
      // Shot physical speed multiplier (calibrated for fun dynamics!)
      const powerScaler = settings.easyMode ? 0.17 : 0.145;
      const speedMagnitude = cappedDist * powerScaler;

      // Save the last shooting stand position for respawning inside ponds safely
      b.lastShotPos = { x: b.x, y: b.y };
      b.vx = Math.cos(launchAngle) * speedMagnitude;
      b.vy = Math.sin(launchAngle) * speedMagnitude;
      b.isRolling = true;

      // Increment global shot count
      strokesRef.current += 1;
      setLocalStrokes(strokesRef.current);
      onStroke(strokesRef.current);

      // Play synthesized golf thwack sound
      sounds.playSwing(Math.round((cappedDist / 120) * 100));

      // Emit nice spark particles on powerful drives
      if (cappedDist > 40) {
        for (let i = 0; i < 12; i++) {
          particlesRef.current.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(launchAngle + (Math.random() - 0.5) * 1) * (1 + Math.random() * 3),
            vy: Math.sin(launchAngle + (Math.random() - 0.5) * 1) * (1 + Math.random() * 3),
            color: '#ffffff',
            size: 2,
            alpha: 0.8,
            decay: 0.05,
            type: 'dust',
          });
        }
      }
    }
  };

  // Mouse Listeners
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) startShotDrag(e.clientX, e.clientY);
  };

  // Touch Listeners (Prevent default scrolls to guarantee responsive game interactions)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      startShotDrag(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Add window level mouse and touch listeners when guiding is active to allow dragging off-screen
  useEffect(() => {
    if (!guide.active) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      moveShotDrag(e.clientX, e.clientY);
    };

    const handleWindowMouseUp = () => {
      endShotDrag();
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        moveShotDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleWindowTouchEnd = () => {
      endShotDrag();
    };

    window.addEventListener('mousemove', handleWindowMouseMove, { passive: true });
    window.addEventListener('mouseup', handleWindowMouseUp, { passive: true });
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: false });
    window.addEventListener('touchend', handleWindowTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('touchend', handleWindowTouchEnd);
    };
  }, [guide.active, guide.startX, guide.startY, guide.currentX, guide.currentY, settings.easyMode]);

  return (
    <div className="relative w-full overflow-hidden select-none" ref={containerRef}>
      <div 
        className="relative overflow-hidden rounded-2xl border border-gray-200/80 shadow-2xl bg-emerald-950/20 aspect-[8/5] cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
        />

        {/* HUD: PAR, Strokes, and Live Score Display (Updated to show All Holes Cumulative Score) */}
        {(() => {
          let totalStrokesVal = 0;
          let totalParVal = 0;

          allHoles.forEach((h) => {
            if (h.id === hole.id) {
              if (localStrokes > 0) {
                totalStrokesVal += localStrokes;
                totalParVal += h.par;
              }
            } else if (scoreboard[h.id] && scoreboard[h.id] > 0) {
              totalStrokesVal += scoreboard[h.id];
              totalParVal += h.par;
            }
          });

          const totalScoreDiff = totalStrokesVal - totalParVal;
          const scoreText = totalStrokesVal === 0 
            ? 'EVEN' 
            : (totalScoreDiff === 0 
                ? 'EVEN' 
                : (totalScoreDiff > 0 ? `+${totalScoreDiff}` : `${totalScoreDiff}`));

          const scoreColorClass = totalStrokesVal === 0
            ? 'text-emerald-400'
            : (totalScoreDiff < 0 
                ? 'text-cyan-400' 
                : (totalScoreDiff === 0 ? 'text-emerald-400' : 'text-rose-400'));

          return (
            <div 
              className={`absolute top-4 left-4 flex flex-row items-center gap-x-3 text-white select-none pointer-events-none transition-all duration-300 font-sans tracking-wide text-xs bg-slate-950/60 px-3 py-1.5 rounded-lg border border-white/10 backdrop-blur-md ${
                guide.active ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              <span className="font-extrabold text-emerald-400">
                Hole {hole.id}
              </span>
              <span className="text-white/20">|</span>
              <span className="text-gray-300">
                PAR: <strong className="font-black text-white">{hole.par}</strong>
              </span>
              <span className="text-white/20">|</span>
              <span className="text-gray-300">
                このホールの打数: <strong className="font-black text-yellow-300">{localStrokes}</strong>
              </span>
              <span className="text-white/20">|</span>
              <span className="text-gray-300">
                全ホール合計スコア: <strong className={`font-black ${scoreColorClass}`}>{scoreText}</strong>
              </span>
              {totalStrokesVal > 0 && (
                <>
                  <span className="text-white/20">||</span>
                  <span className="text-gray-400 text-[10px]">
                    総打数: <strong className="text-white font-mono">{totalStrokesVal}</strong>
                  </span>
                </>
              )}
            </div>
          );
        })()}



        {/* Floating penalty alert */}
        {ball.isWaterHazard && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 backdrop-blur-xs transition-opacity duration-300">
            <div className="px-6 py-4 rounded-xl bg-red-600 border border-red-500 shadow-xl text-center scale-up-center">
              <h4 className="text-xl font-extrabold text-white tracking-widest animate-bounce">
                🌊 WATER HAZARD!
              </h4>
              <p className="text-sm font-medium text-red-100 mt-1">
                池ポチャ (+1打ペナルティ)
              </p>
            </div>
          </div>
        )}

        {/* Hovering Power Indicator inside the dragging frame */}
        {guide.active && guide.power > 0 && (
          <div 
            className="absolute bg-black/85 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-gray-600 flex flex-col gap-1 w-28 shadow-xl pointer-events-none transition-all duration-75 z-20"
            style={{
              left: `${(ball.x / hole.width) * 100}%`,
              top: `${(ball.y / hole.height) * 100}%`,
              transform: 'translate(-50%, -140%)',
            }}
          >
            <div className="flex justify-between text-[10px] font-mono text-gray-300 font-black uppercase tracking-wider leading-none">
              <span>Power</span>
              <span style={{ color: `hsl(${120 - guide.power * 1.2}, 95%, 52%)` }}>
                {guide.power}%
              </span>
            </div>
            
            {/* Live Progress Bar */}
            <div className="w-full bg-gray-700/60 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${guide.power}%`,
                  backgroundColor: `hsl(${120 - guide.power * 1.2}, 95%, 52%)`,
                }}
              />
            </div>
            {/* Tooltip little downward arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-t-black/85" />
          </div>
        )}
      </div>
    </div>
  );
};
