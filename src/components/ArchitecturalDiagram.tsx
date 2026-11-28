import React from 'react';

interface ArchitecturalDiagramProps {
  type: 'proportion' | 'section' | 'colophon-grid';
}

export const ArchitecturalDiagram: React.FC<ArchitecturalDiagramProps> = ({
  type,
}) => {
  if (type === 'proportion') {
    return (
      <div className="w-full h-full bg-[#F7F6F2] border border-[#E5E4DE] flex items-center justify-center p-4">
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-h-full text-[#141413]"
          aria-label="Harmonic structural grid proportion study"
          role="img"
        >
          <rect
            x="24"
            y="24"
            width="272"
            height="172"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <line
            x1="132"
            y1="24"
            x2="132"
            y2="196"
            stroke="currentColor"
            strokeWidth="1"
          />
          <line
            x1="24"
            y1="110"
            x2="296"
            y2="110"
            stroke="#1E3A8A"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <line
            x1="204"
            y1="24"
            x2="204"
            y2="196"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <line
            x1="24"
            y1="196"
            x2="296"
            y2="24"
            stroke="#1E3A8A"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          <path
            d="M 132 196 A 108 108 0 0 1 240 88"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.2"
          />
          <circle cx="132" cy="110" r="3" fill="#1E3A8A" />
          <text
            x="32"
            y="42"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fill="#64645E"
          >
            1 : 1.414 BAY
          </text>
          <text
            x="140"
            y="186"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fill="#1E3A8A"
          >
            DATUM 1580
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'section') {
    return (
      <div className="w-full h-full bg-[#F7F6F2] border border-[#E5E4DE] flex items-center justify-center p-4">
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-h-full text-[#141413]"
          aria-label="North-light sawtooth daylight baffle section"
          role="img"
        >
          {/* Floor datum */}
          <line
            x1="20"
            y1="186"
            x2="300"
            y2="186"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Sawtooth roof bays */}
          <path
            d="M 28 186 L 28 76 L 106 36 L 106 76 L 184 36 L 184 76 L 262 36 L 262 76 L 292 76 L 292 186"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Curved plaster light scoops */}
          <path
            d="M 32 92 Q 72 88 104 48"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.2"
          />
          <path
            d="M 110 92 Q 150 88 182 48"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.2"
          />
          <path
            d="M 188 92 Q 228 88 260 48"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.2"
          />
          {/* Diffused light rays */}
          <line
            x1="96"
            y1="52"
            x2="66"
            y2="174"
            stroke="#1E3A8A"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          <line
            x1="174"
            y1="52"
            x2="144"
            y2="174"
            stroke="#1E3A8A"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          <text
            x="32"
            y="174"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fill="#64645E"
          >
            32° NORTH SCOOP · 420 LUX
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#F7F6F2] border border-[#E5E4DE] flex items-center justify-center p-4">
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full max-h-full text-[#141413]"
        aria-label="Top-hinged folio binding geometry diagram"
        role="img"
      >
        {/* Fixed top hinge axis */}
        <line
          x1="44"
          y1="54"
          x2="276"
          y2="54"
          stroke="#1E3A8A"
          strokeWidth="2"
        />
        <circle cx="52" cy="54" r="3.5" fill="#1E3A8A" />
        <circle cx="268" cy="54" r="3.5" fill="#1E3A8A" />
        {/* Resting leaf */}
        <rect
          x="64"
          y="54"
          width="192"
          height="112"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        {/* Turning arc */}
        <path
          d="M 256 166 Q 288 110 256 54"
          fill="none"
          stroke="#1E3A8A"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text
          x="74"
          y="42"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          fill="#1E3A8A"
        >
          FIXED TOP SPINE (0% DRIFT)
        </text>
        <text
          x="74"
          y="150"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          fill="#64645E"
        >
          EDITION IV · 320 GSM RAG
        </text>
      </svg>
    </div>
  );
};
