import { useEffect, useState } from 'react';
import { Flag } from 'lucide-react';
import {
  getLastAnimatedSteps,
  setLastAnimatedSteps,
} from '../../lib/toliStorage';

export interface TrailFootprint {
  id: string;
  nickname: string;
  avatarColour: string;
  steps: number;
}

interface ToliTrailPathProps {
  totalSteps: number;
  pastMemberSteps?: number;
  footprints: TrailFootprint[];
  /** Disable persisting animation state for the Demo Toli preview. */
  isDemo?: boolean;
}

interface Point {
  x: number;
  y: number;
}

// Smooth winding S-curve waypoints inside a 320×220 viewBox
const WAYPOINTS: Point[] = [
  { x: 40, y: 190 },
  { x: 115, y: 185 },
  { x: 205, y: 170 },
  { x: 270, y: 145 },
  { x: 245, y: 108 },
  { x: 165, y: 100 },
  { x: 85, y: 92 },
  { x: 56, y: 58 },
  { x: 135, y: 38 },
  { x: 255, y: 34 },
];

const PATH_D =
  'M 40 190 C 120 192, 235 182, 270 145 C 295 118, 235 104, 165 100 C 95 96, 36 86, 56 58 C 76 30, 180 34, 255 34';

function pointAtFraction(t: number): Point {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (WAYPOINTS.length - 1);
  const i = Math.min(WAYPOINTS.length - 2, Math.floor(scaled));
  const localT = scaled - i;
  const a = WAYPOINTS[i]!;
  const b = WAYPOINTS[i + 1]!;
  return {
    x: a.x + (b.x - a.x) * localT,
    y: a.y + (b.y - a.y) * localT,
  };
}

function computeNextCheckpointTarget(totalSteps: number): number {
  const milestones = [15, 30, 50, 75, 100, 150, 200];
  for (const m of milestones) {
    if (totalSteps < m) return m;
  }
  return Math.ceil((totalSteps + 25) / 50) * 50;
}

/**
 * FR-070 to FR-073: Winding visual Toli Trail with checkpoints, member
 * footprints, and smooth marker animation respecting prefers-reduced-motion.
 */
export function ToliTrailPath({
  totalSteps,
  pastMemberSteps = 0,
  footprints,
  isDemo = false,
}: ToliTrailPathProps) {
  const target = computeNextCheckpointTarget(totalSteps);
  const finalFraction = Math.min(1, totalSteps / target);

  const [displayFraction, setDisplayFraction] = useState<number>(() => {
    if (isDemo) return finalFraction;
    const prevSteps = getLastAnimatedSteps();
    return Math.min(1, prevSteps / target);
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || isDemo) {
      setDisplayFraction(finalFraction);
      if (!isDemo) setLastAnimatedSteps(totalSteps);
      return;
    }

    const timer = window.setTimeout(() => {
      setDisplayFraction(finalFraction);
      setLastAnimatedSteps(totalSteps);
    }, 140);

    return () => window.clearTimeout(timer);
  }, [finalFraction, isDemo, totalSteps]);

  const currentPoint = pointAtFraction(displayFraction);
  const checkpoints = [
    { fraction: 0.33, label: `${Math.round(target * 0.33)}` },
    { fraction: 0.66, label: `${Math.round(target * 0.66)}` },
    { fraction: 1.0, label: `${target}` },
  ];

  // Spread member footprints proportionally along their cumulative contribution
  let cumulative = pastMemberSteps;
  const placedFootprints = footprints.map((fp) => {
    cumulative += fp.steps;
    const fraction = Math.min(1, cumulative / target);
    return { ...fp, point: pointAtFraction(fraction) };
  });

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-text-secondary">
            Shared Toli Trail
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tabular-nums text-accent">
              {totalSteps}
            </span>
            <span className="text-xs font-semibold text-text-secondary">
              / {target} steps to next checkpoint
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent">
          <Flag className="h-3 w-3" aria-hidden="true" />
          Never resets
        </span>
      </div>

      {/* Winding SVG Path */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070B08] p-2">
        <svg
          viewBox="0 0 320 220"
          className="h-auto w-full"
          role="img"
          aria-label={`Toli Trail progress: ${totalSteps} of ${target} steps completed`}
        >
          {/* Subtle trail glow */}
          <defs>
            <filter id="limeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Base winding track */}
          <path
            d={PATH_D}
            fill="none"
            stroke="rgba(255,255,255,0.10)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={PATH_D}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="2"
            strokeDasharray="5 8"
            strokeLinecap="round"
          />

          {/* Progress stroke in lime */}
          <path
            d={PATH_D}
            fill="none"
            stroke="#B7FF00"
            strokeWidth="8"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${Math.round(displayFraction * 100)} 100`}
            style={{
              transition: 'stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            filter="url(#limeGlow)"
          />

          {/* Checkpoint nodes */}
          {checkpoints.map((cp) => {
            const pt = pointAtFraction(cp.fraction);
            const reached = finalFraction >= cp.fraction;
            return (
              <g key={cp.label}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={reached ? 11 : 9}
                  fill={reached ? '#B7FF00' : '#151F16'}
                  stroke={reached ? '#101800' : 'rgba(255,255,255,0.35)'}
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={pt.y + 3.5}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="800"
                  fill={reached ? '#101800' : '#F4F7F2'}
                >
                  {cp.label}
                </text>
              </g>
            );
          })}

          {/* Individual member footprints */}
          {placedFootprints.map((fp, idx) => (
            <g key={fp.id}>
              <circle
                cx={fp.point.x}
                cy={fp.point.y + (idx % 2 === 0 ? -15 : 15)}
                r="7.5"
                fill={fp.avatarColour}
                stroke="#050706"
                strokeWidth="2"
              />
              <text
                x={fp.point.x}
                y={fp.point.y + (idx % 2 === 0 ? -12 : 18)}
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#101800"
              >
                {fp.nickname.charAt(0).toUpperCase()}
              </text>
            </g>
          ))}

          {/* Current animated trailhead marker */}
          <g
            style={{
              transform: `translate(${currentPoint.x}px, ${currentPoint.y}px)`,
              transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <circle r="10" fill="rgba(183,255,0,0.22)" />
            <circle r="5.5" fill="#B7FF00" stroke="#101800" strokeWidth="1.5" />
          </g>

          {/* Start label */}
          <text
            x="38"
            y="212"
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#A4AEA5"
          >
            Start
          </text>
        </svg>
      </div>

      {pastMemberSteps > 0 && (
        <p className="text-[11px] text-text-secondary">
          Includes <strong className="text-text-main">{pastMemberSteps}</strong>{' '}
          steps contributed by past members — earned progress is never removed.
        </p>
      )}
    </div>
  );
}
