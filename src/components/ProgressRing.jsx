import React from 'react';

export function ProgressRing({
  percentage,
  status = 'safe',
  size = 64,
  strokeWidth = 6,
  showLabel = true,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped =
    percentage === null || percentage === undefined
      ? 0
      : Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  const colorMap = {
    safe: {
      strokeCls: 'stroke-safe',
      trackCls: 'stroke-safe-soft',
      textCls: 'text-safe',
    },
    warning: {
      strokeCls: 'stroke-warn',
      trackCls: 'stroke-warn-soft',
      textCls: 'text-warn',
    },
    danger: {
      strokeCls: 'stroke-danger',
      trackCls: 'stroke-danger-soft',
      textCls: 'text-danger',
    },
    untracked: {
      strokeCls: 'stroke-faint',
      trackCls: 'stroke-surface-soft',
      textCls: 'text-muted',
    },
  };

  const palette = colorMap[status] || colorMap.safe;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={palette.trackCls}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${palette.strokeCls} transition-all duration-500 ease-out`}
        />
      </svg>
      {showLabel && (
        <span
          className={`absolute font-mono font-bold tabular-nums leading-none ${palette.textCls}`}
          style={{ fontSize: size >= 76 ? '0.95rem' : '0.78rem' }}
        >
          {percentage === null || percentage === undefined
            ? '—'
            : `${Math.round(percentage)}%`}
        </span>
      )}
    </div>
  );
}
