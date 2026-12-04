import React from "react";

interface ApertureLogoProps {
  size?: number;
  className?: string;
  rotationDeg?: number;
  showRegistrationMarks?: boolean;
}

/**
 * Geometric sliced cinema aperture SVG emblem.
 * Uses a diagonal scope cut bisecting an 8-blade iris ring with a crimson registration tick.
 */
export function ApertureLogo({
  size = 44,
  className = "",
  rotationDeg = 0,
  showRegistrationMarks = true,
}: ApertureLogoProps) {
  const uid = React.useId().replace(/:/g, "");
  const topClipId = `aperture-top-${uid}`;
  const bottomClipId = `aperture-bottom-${uid}`;

  const bladeAngles = [0, 45, 90, 135, 180, 225, 270, 315];

  const renderIris = (offsetX: number, offsetY: number) => (
    <g transform={`translate(${offsetX}, ${offsetY})`}>
      <circle
        cx="50"
        cy="50"
        r="43"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.9"
      />
      <circle
        cx="50"
        cy="50"
        r="34"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.35"
        strokeDasharray="3 4"
      />
      <g
        transform={`rotate(${rotationDeg} 50 50)`}
        style={{ transition: "transform 0.08s linear" }}
      >
        {bladeAngles.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 50 50)`}>
            <line
              x1="50"
              y1="14"
              x2="65"
              y2="37"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeOpacity="0.88"
            />
          </g>
        ))}
        <polygon
          points="50,33 62,38 67,50 62,62 50,67 38,62 33,50 38,38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.85"
        />
      </g>
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Nishchal Gowda R Sliced Aperture Emblem"
    >
      <defs>
        <clipPath id={topClipId}>
          <polygon points="0,0 100,0 100,32 0,68" />
        </clipPath>
        <clipPath id={bottomClipId}>
          <polygon points="0,70 100,34 100,100 0,100" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${topClipId})`}>{renderIris(-1.4, -1.1)}</g>
      <g clipPath={`url(#${bottomClipId})`}>{renderIris(1.4, 1.1)}</g>

      {/* Diagonal cinema-scope slice accent */}
      <line
        x1="6"
        y1="67"
        x2="94"
        y2="33"
        stroke="#D92323"
        strokeWidth="1.6"
      />
      <circle cx="50" cy="50" r="2.2" fill="#D92323" />

      {showRegistrationMarks && (
        <>
          <line x1="50" y1="1" x2="50" y2="6" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="50" y1="94" x2="50" y2="99" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="1" y1="50" x2="6" y2="50" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="94" y1="50" x2="99" y2="50" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
        </>
      )}
    </svg>
  );
}
