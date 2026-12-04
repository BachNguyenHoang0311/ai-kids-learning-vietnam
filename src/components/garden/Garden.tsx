import type { GardenStage } from '../../types';

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300];

function Flower() {
  return (
    <>
      <path d="M100 170 L100 95" stroke="#34D399" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="86" cy="145" rx="13" ry="7" fill="#6EE7B7" transform="rotate(-25 86 145)" />
      <ellipse cx="114" cy="150" rx="13" ry="7" fill="#6EE7B7" transform="rotate(25 114 150)" />
      {PETAL_ANGLES.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 100 + Math.cos(rad) * 14;
        const cy = 85 + Math.sin(rad) * 14;
        return <ellipse key={angle} cx={cx} cy={cy} rx="10" ry="7" fill="#FDA4AF" transform={`rotate(${angle} ${cx} ${cy})`} />;
      })}
      <circle cx="100" cy="85" r="10" fill="#FCD34D" />
    </>
  );
}

function Butterfly() {
  return (
    <g transform="translate(130 62)" className="origin-center animate-float">
      <ellipse cx="-9" cy="0" rx="10" ry="7" fill="#C4B5FD" transform="rotate(-20 -9 0)" />
      <ellipse cx="9" cy="0" rx="10" ry="7" fill="#C4B5FD" transform="rotate(20 9 0)" />
      <ellipse cx="0" cy="0" rx="2.5" ry="8" fill="#78716C" />
    </g>
  );
}

export default function Garden({ stage, size = 200 }: { stage: GardenStage; size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`Khu vườn: ${stage}`}>
      {/* soil */}
      <ellipse cx="100" cy="176" rx="72" ry="14" fill="#E7D2AE" />

      {stage === 'seed' && <ellipse cx="100" cy="168" rx="8" ry="10" fill="#A9855C" />}

      {stage === 'sprout' && (
        <g className="origin-bottom animate-sway">
          <path d="M100 170 L100 132" stroke="#34D399" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="88" cy="134" rx="13" ry="7" fill="#6EE7B7" transform="rotate(-25 88 134)" />
          <ellipse cx="112" cy="134" rx="13" ry="7" fill="#6EE7B7" transform="rotate(25 112 134)" />
        </g>
      )}

      {stage === 'flower' && (
        <g className="origin-bottom animate-sway">
          <Flower />
        </g>
      )}

      {stage === 'butterfly' && (
        <g className="origin-bottom animate-sway">
          <Flower />
          <Butterfly />
        </g>
      )}

      {stage === 'tree' && (
        <g className="origin-bottom animate-sway">
          <rect x="93" y="110" width="14" height="60" rx="6" fill="#B08968" />
          <circle cx="100" cy="95" r="34" fill="#6EE7B7" />
          <circle cx="75" cy="107" r="24" fill="#6EE7B7" />
          <circle cx="125" cy="107" r="24" fill="#6EE7B7" />
          <circle cx="80" cy="86" r="5" fill="#FDA4AF" />
          <circle cx="120" cy="92" r="5" fill="#FDA4AF" />
          <circle cx="100" cy="70" r="5" fill="#FDA4AF" />
        </g>
      )}
    </svg>
  );
}
