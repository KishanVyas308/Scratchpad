import { motion, type MotionValue } from 'framer-motion';
import { useId } from 'react';
import type { ScratchmanPose } from '../context/ScratchmanContext';

interface RobotProps {
  pose: ScratchmanPose;
  gaze: MotionValue<number>;
  pitch: MotionValue<number>;
  left: boolean;
  speaking: boolean;
  smiling: boolean;
  excited: boolean;
  wave: boolean;
}

// The head, visor, arms and eyes move independently. Keep the glass reflections
// still relative to the head so only the LEDs follow the visitor's pointer.
export function ScratchmanRobot({
  pose,
  gaze,
  pitch,
  left,
  speaking,
  smiling,
  excited,
  wave,
}: RobotProps) {
  const id = useId().replace(/:/g, '');
  const paint = (part: string) => 'url(#' + id + part + ')';
  const thinking = pose === 'thinking' && !smiling && !excited;
  return (
    <svg className="sm-robot" viewBox="0 0 120 124" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'shell'} x2=".25" y2="1">
          <stop stopColor="#fffef6" />
          <stop offset=".48" stopColor="#e9eae0" />
          <stop offset=".79" stopColor="#c2c6bb" />
          <stop offset="1" stopColor="#747b71" />
        </linearGradient>
        <linearGradient id={id + 'glass'} x2=".32" y2="1">
          <stop stopColor="#3a4142" />
          <stop offset=".49" stopColor="#151b1b" />
          <stop offset="1" stopColor="#070b0b" />
        </linearGradient>
        <linearGradient id={id + 'lime'} x2=".35" y2="1">
          <stop stopColor="#f2ff98" />
          <stop offset=".38" stopColor="#c8ff00" />
          <stop offset="1" stopColor="#7caa00" />
        </linearGradient>
        <radialGradient id={id + 'aura'}>
          <stop stopColor="#ceeaff" stopOpacity=".35" />
          <stop offset="1" stopColor="#c8ff00" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="116" rx="24" ry="3" fill="#030402" opacity=".6" />
      <ellipse cx="60" cy="115" rx="19" ry="4" fill={paint('aura')} />
      <g className="sm-hovercraft">
        <path d="M49 104Q60 111 71 104" stroke="#c8ff00" strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M35 82Q34 69 60 69T85 82L79 99Q76 107 60 107Q44 107 41 99Z"
          fill={paint('shell')}
          stroke="#161c19"
          strokeWidth="2"
        />
        <path d="M39 79Q60 90 81 79L77 95Q74 103 60 103Q46 103 43 95Z" fill={paint('glass')} />
        <path
          d="M67 88H56L53 92H66L63 97H52"
          stroke="#c8ff00"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[-1, 1].map((dir) => {
          const inside = left ? dir === 1 : dir === -1;
          const raised = excited || (inside && (pose === 'pointing' || wave));
          return (
            <g key={dir} transform={'translate(' + (60 + dir * 23) + ' 83) scale(' + dir + ' 1)'}>
              <circle r="6" fill="#434b46" />
              <g
                className="sm-arm"
                style={{
                  transform:
                    'translateX(' +
                    (raised ? 5 : 0) +
                    'px) rotate(' +
                    (raised ? -65 : thinking && inside ? 18 : 0) +
                    'deg)',
                }}
              >
                <g className={wave || excited ? 'sm-wave' : ''}>
                  <path d="M0 0Q11 0 14 10" stroke="#6b726b" strokeWidth="8" strokeLinecap="round" />
                  <rect
                    x="7"
                    y="4"
                    width="16"
                    height="18"
                    rx="7"
                    transform="rotate(-25 15 13)"
                    fill={paint('shell')}
                    stroke="#1d211f"
                    strokeWidth="1.6"
                  />
                  <path d="M9 12L19 7" stroke="#a4be57" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              </g>
            </g>
          );
        })}
        <g
          className="sm-head"
          style={{
            transform:
              'rotate(' + (excited ? 0 : thinking ? 7 : smiling ? -6 : wave ? -4 : 0) + 'deg)',
          }}
        >
          <path d="M60 22V10" stroke="#acb2a8" strokeWidth="4" />
          <circle cx="60" cy="10" r="10" fill={paint('aura')} />
          <circle cx="60" cy="10" r="5.8" fill={paint('lime')} stroke="#303724" strokeWidth="1.5" />
          <circle cx="58.6" cy="8.3" r="1.6" fill="white" />
          <rect
            x="11"
            y="36"
            width="98"
            height="29"
            rx="11"
            fill={paint('lime')}
            stroke="#22271e"
            strokeWidth="2.5"
          />
          <path
            d="M19 48Q19 22 42 20Q60 18 78 20Q101 22 101 48Q101 72 84 76Q60 82 36 76Q19 72 19 48Z"
            fill={paint('shell')}
            stroke="#191d19"
            strokeWidth="2.3"
          />
          <path
            d="M29 32Q36 22 63 23"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".9"
          />
          <rect
            x="25"
            y="28"
            width="70"
            height="43"
            rx="18"
            fill={paint('glass')}
            stroke="#4a504b"
            strokeWidth="2"
          />
          <path
            d="M32 40Q36 31 48 32H64"
            stroke="#ffffff"
            strokeOpacity=".19"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <motion.g style={{ x: gaze, y: pitch }}>
            <g className="sm-eyes">
              {excited || smiling ? (
                <path
                  d="M38 50Q44 37 50 50M70 50Q76 37 82 50"
                  stroke="#d2ff30"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <rect
                    x="39"
                    y={thinking ? 45 : 39}
                    width="9.5"
                    height={thinking ? 7 : 15}
                    rx="4.7"
                    fill="#c8ff00"
                  />
                  <rect x="71.5" y="39" width="9.5" height="15" rx="4.7" fill="#c8ff00" />
                  <path
                    d={thinking ? 'M38 39L48 41' : 'M39 36L47 35'}
                    stroke="#e0ff7f"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path d="M73 35L81 36" stroke="#e0ff7f" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
            </g>
            <path
              d="M36 56h5M79 56h5"
              stroke="#faab82"
              opacity={smiling ? 1 : 0.65}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              className={speaking ? 'sm-mouth' : ''}
              d={
                thinking
                  ? 'M55 61Q61 61 64 58'
                  : excited || smiling
                    ? 'M51 56Q60 72 69 56Z'
                    : 'M54 58Q60 65 66 58'
              }
              fill={excited || smiling ? '#c8ff00' : 'none'}
              stroke="#d5ff51"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>
        </g>
        {excited && (
          <g className="sm-sparks" fill="#daff55">
            <path d="M11 8L14 16 22 19 14 22 11 30 8 22 0 19 8 16Z" />
            <path d="M106 3L109 12 118 15 109 18 106 27 103 18 94 15 103 12Z" />
          </g>
        )}
      </g>
    </svg>
  );
}
