import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ForwardStep, TransformerTrace } from '../math/transformer';
import { getHeadDim, getKvGroupSize } from '../math/config';
import type { ExplorerLevel, LabId, NodeId } from '../types';

interface SceneProps {
  trace: TransformerTrace;
  level: ExplorerLevel;
  blockIndex: number;
  selectedNode: NodeId;
  selectedHead: number;
  activeStep: ForwardStep;
  exploded: boolean;
  showShapes: boolean;
  showConcreteShapes: boolean;
  showDataFlow: boolean;
  isPlaying: boolean;
  resetSignal: number;
  onSelectNode: (node: NodeId, blockIdx?: number) => void;
  onDrillToLevel: (level: ExplorerLevel, node?: NodeId, blockIdx?: number, lab?: LabId) => void;
  onSelectHead: (headIdx: number) => void;
}

const COLORS = {
  bg: '#090908',
  slab: '#161614',
  slabHover: '#1f211c',
  slabActive: '#212714',
  edge: '#34342e',
  edgeHover: '#9fb852',
  edgeActive: '#c8ff00',
  accent: '#c8ff00',
  residual: '#c7a455',
  kv: '#5eb8c4',
  text: '#f0eee6',
  muted: '#8d8a80',
};

interface SlabModuleProps {
  position: [number, number, number];
  size: [number, number, number];
  label: string;
  sublabel?: string;
  active?: boolean;
  highlighted?: boolean;
  accentColor?: string;
  showLabel?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
}

const SlabModule: React.FC<SlabModuleProps> = ({
  position,
  size,
  label,
  sublabel,
  active = false,
  highlighted = false,
  accentColor = COLORS.accent,
  showLabel = true,
  onClick,
  onDoubleClick,
}) => {
  const [hovered, setHovered] = useState(false);

  const edgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [size[0], size[1], size[2]]);

  useEffect(() => {
    return () => {
      edgesGeo.dispose();
    };
  }, [edgesGeo]);

  const fillColor = active
    ? COLORS.slabActive
    : highlighted || hovered
      ? COLORS.slabHover
      : COLORS.slab;

  const lineColor = active || highlighted
    ? accentColor
    : hovered
      ? COLORS.edgeHover
      : COLORS.edge;

  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onDoubleClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={fillColor}
          roughness={0.55}
          metalness={0.25}
          transparent
          opacity={active ? 0.96 : 0.88}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={lineColor} />
      </lineSegments>

      {/* Top accent strip when active */}
      {(active || highlighted) && (
        <mesh position={[0, size[1] / 2 + 0.015, 0]}>
          <boxGeometry args={[size[0] * 0.92, 0.025, size[2] * 0.92]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.75} />
        </mesh>
      )}

      {showLabel && (
        <Html
          position={[0, 0, size[2] / 2 + 0.08]}
          center
          distanceFactor={12}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            className="whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] tracking-wide"
            style={{
              backgroundColor: 'rgba(10, 10, 9, 0.9)',
              borderColor: active || highlighted ? accentColor : '#2c2c28',
              color: active || highlighted ? accentColor : COLORS.text,
            }}
          >
            <div className="font-semibold">{label}</div>
            {sublabel && (
              <div className="text-[8.5px]" style={{ color: COLORS.muted }}>
                {sublabel}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

interface DataPulseProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  speed?: number;
  visible?: boolean;
}

const DataPulse: React.FC<DataPulseProps> = ({
  start,
  end,
  color = COLORS.accent,
  speed = 0.7,
  visible = true,
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * 10, []);

  useFrame(({ clock }) => {
    if (!ref.current || !visible) return;
    const t = (clock.getElapsedTime() * speed + offset) % 1;
    ref.current.position.set(
      start[0] + (end[0] - start[0]) * t,
      start[1] + (end[1] - start[1]) * t,
      start[2] + (end[2] - start[2]) * t
    );
  });

  if (!visible) return null;
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.075, 10, 10]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
};

const CameraRig: React.FC<{
  targetPos: [number, number, number];
  lookAt: [number, number, number];
  resetSignal: number;
}> = ({ targetPos, lookAt, resetSignal }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(true);
  const desiredPos = useRef(new THREE.Vector3(...targetPos));
  const desiredTarget = useRef(new THREE.Vector3(...lookAt));

  useEffect(() => {
    desiredPos.current.set(...targetPos);
    desiredTarget.current.set(...lookAt);
    animatingRef.current = true;
  }, [targetPos[0], targetPos[1], targetPos[2], lookAt[0], lookAt[1], lookAt[2], resetSignal]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const step = Math.min(delta * 4.2, 0.14);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    }
    if (
      camera.position.distanceTo(desiredPos.current) < 0.05 &&
      (!controlsRef.current || controlsRef.current.target.distanceTo(desiredTarget.current) < 0.05)
    ) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={28}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
};

/* ---------------- LEVEL 0: ENTIRE TRANSFORMER ---------------- */
const Level0Model: React.FC<{
  trace: TransformerTrace;
  blockIndex: number;
  selectedNode: NodeId;
  activeStep: ForwardStep;
  exploded: boolean;
  showShapes: boolean;
  showConcreteShapes: boolean;
  showDataFlow: boolean;
  onSelectNode: (node: NodeId, blockIdx?: number) => void;
  onDrillToLevel: (level: ExplorerLevel, node?: NodeId, blockIdx?: number) => void;
}> = ({
  trace,
  blockIndex,
  selectedNode,
  activeStep,
  exploded,
  showShapes,
  showConcreteShapes,
  showDataFlow,
  onSelectNode,
  onDrillToLevel,
}) => {
  const { config } = trace;
  const gap = exploded ? 1.85 : 1.25;
  const n = config.nLayers;

  const shapeLabel = (sym: string, conc: string) =>
    showShapes ? (showConcreteShapes ? conc : sym) : undefined;

  const totalHeight = (n + 2) * gap;
  const yStart = -totalHeight / 2 + gap * 0.5;

  const embedY = yStart;
  const blockYs = Array.from({ length: n }, (_, i) => yStart + (i + 1) * gap);
  const finalNormY = yStart + (n + 1) * gap;
  const lmHeadY = finalNormY + gap * 0.9;
  const logitsY = lmHeadY + gap * 0.85;

  return (
    <group>
      {/* Embedding slab */}
      <SlabModule
        position={[0, embedY, 0]}
        size={[3.8, 0.58, 2.0]}
        label="Token Embeddings"
        sublabel={shapeLabel('[B, S, d_model]', `[1, ${config.seqLen}, ${config.dModel}]`)}
        active={selectedNode === 'embedding'}
        highlighted={activeStep.stage === 'embedding'}
        onClick={() => onSelectNode('embedding')}
      />

      {/* Residual vertical flow rail */}
      <Line
        points={[
          [0, embedY + 0.3, 0],
          [0, logitsY - 0.25, 0],
        ]}
        color={COLORS.edge}
        lineWidth={1.5}
      />

      {/* Repeated Transformer blocks */}
      {blockYs.map((y, idx) => {
        const isCurrentBlock = activeStep.layerIndex === idx;
        const isSelectedBlock = selectedNode === 'block' && blockIndex === idx;
        return (
          <group key={idx}>
            <SlabModule
              position={[0, y, 0]}
              size={[4.4, 0.82, 2.4]}
              label={`Transformer Block ${idx + 1}`}
              sublabel={shapeLabel(
                `RMSNorm → GQA(${config.nHeads}:${config.nKvHeads}) → SwiGLU`,
                `[1, ${config.seqLen}, ${config.dModel}] → [1, ${config.seqLen}, ${config.dModel}]`
              )}
              active={isSelectedBlock}
              highlighted={isCurrentBlock}
              onClick={() => onDrillToLevel(1, 'block', idx)}
            />
            {/* Side residual bypass cue */}
            <Line
              points={[
                [-2.2, y - 0.35, 0],
                [-2.75, y - 0.35, 0],
                [-2.75, y + 0.35, 0],
                [-2.2, y + 0.35, 0],
              ]}
              color={COLORS.residual}
              lineWidth={1.25}
            />
            {showDataFlow && (
              <DataPulse
                start={[0, (idx === 0 ? embedY : blockYs[idx - 1]) + 0.35, 0.4]}
                end={[0, y - 0.42, 0.4]}
                color={isCurrentBlock ? COLORS.accent : '#7ea120'}
                speed={0.6}
              />
            )}
          </group>
        );
      })}

      {/* Final RMSNorm */}
      <SlabModule
        position={[0, finalNormY, 0]}
        size={[3.4, 0.48, 1.8]}
        label="Final RMSNorm"
        sublabel={shapeLabel('[B, S, d_model]', `[1, ${config.seqLen}, ${config.dModel}]`)}
        active={selectedNode === 'final_norm'}
        highlighted={activeStep.stage === 'final_norm'}
        onClick={() => onSelectNode('final_norm')}
      />

      {/* LM Head */}
      <SlabModule
        position={[0, lmHeadY, 0]}
        size={[3.8, 0.56, 1.9]}
        label="LM Head"
        sublabel={shapeLabel('[B, S, V]', `[1, ${config.seqLen}, ${config.vocabSize}]`)}
        active={selectedNode === 'lm_head'}
        highlighted={activeStep.stage === 'lm_head'}
        onClick={() => onSelectNode('lm_head')}
      />

      {/* Next-token readout */}
      <SlabModule
        position={[0, logitsY, 0]}
        size={[3.2, 0.48, 1.5]}
        label={`Softmax → "${trace.predictedToken}"`}
        sublabel={shapeLabel('argmax(P(next))', `p=${(Math.max(...trace.nextTokenProbs) * 100).toFixed(1)}%`)}
        active={activeStep.stage === 'logits_softmax'}
        accentColor={COLORS.accent}
        onClick={() => onSelectNode('lm_head')}
      />

      {showDataFlow && (
        <DataPulse
          start={[0, finalNormY + 0.25, 0.3]}
          end={[0, logitsY - 0.25, 0.3]}
          speed={0.75}
        />
      )}
    </group>
  );
};

/* ---------------- LEVEL 1: INSIDE TRANSFORMER BLOCK ---------------- */
const Level1Block: React.FC<{
  trace: TransformerTrace;
  blockIndex: number;
  selectedNode: NodeId;
  activeStep: ForwardStep;
  showShapes: boolean;
  showConcreteShapes: boolean;
  showDataFlow: boolean;
  onSelectNode: (node: NodeId) => void;
  onDrillToLevel: (level: ExplorerLevel, node?: NodeId, blockIdx?: number, lab?: LabId) => void;
}> = ({
  trace,
  blockIndex,
  selectedNode,
  activeStep,
  showShapes,
  showConcreteShapes,
  showDataFlow,
  onSelectNode,
  onDrillToLevel,
}) => {
  const { config } = trace;
  const shape = showShapes
    ? showConcreteShapes
      ? `[1, ${config.seqLen}, ${config.dModel}]`
      : '[B, S, d_model]'
    : undefined;

  const isThisBlockStep = activeStep.layerIndex === blockIndex;

  return (
    <group>
      {/* Main backbone line */}
      <Line
        points={[
          [-5.6, 0, 0],
          [5.6, 0, 0],
        ]}
        color={COLORS.edge}
        lineWidth={1.6}
      />

      {/* Residual bypass 1 (over Attention) */}
      <Line
        points={[
          [-4.2, 0, 0],
          [-4.2, 2.0, 0],
          [-0.2, 2.0, 0],
          [-0.2, 0.3, 0],
        ]}
        color={COLORS.residual}
        lineWidth={2}
      />
      {/* Residual bypass 2 (over SwiGLU) */}
      <Line
        points={[
          [0.2, 0, 0],
          [0.2, 2.0, 0],
          [4.3, 2.0, 0],
          [4.3, 0.3, 0],
        ]}
        color={COLORS.residual}
        lineWidth={2}
      />

      <Html position={[-2.2, 2.25, 0]} center style={{ pointerEvents: 'none' }}>
        <div className="border border-[#c7a455]/50 bg-[#0a0a0a]/90 px-2 py-0.5 font-mono text-[9.5px] text-[#c7a455]">
          Residual: u = x + Attn(RMSNorm(x))
        </div>
      </Html>
      <Html position={[2.25, 2.25, 0]} center style={{ pointerEvents: 'none' }}>
        <div className="border border-[#c7a455]/50 bg-[#0a0a0a]/90 px-2 py-0.5 font-mono text-[9.5px] text-[#c7a455]">
          Residual: y = u + FFN(RMSNorm(u))
        </div>
      </Html>

      <SlabModule
        position={[-5.2, 0, 0]}
        size={[1.4, 0.9, 1.8]}
        label="Input x"
        sublabel={shape}
        onClick={() => onSelectNode('block')}
      />
      <SlabModule
        position={[-3.3, 0, 0]}
        size={[1.45, 0.85, 1.8]}
        label="RMSNorm 1"
        sublabel="Click → Lab"
        active={selectedNode === 'rms_attn'}
        highlighted={isThisBlockStep && activeStep.stage === 'rms_attn'}
        onClick={() => onDrillToLevel(3, 'rms_attn', blockIndex, 'rmsnorm')}
      />
      <SlabModule
        position={[-1.55, 0, 0]}
        size={[1.65, 1.25, 2.1]}
        label="GQA Attention"
        sublabel={`${config.nHeads}Q / ${config.nKvHeads}KV · Drill`}
        active={selectedNode === 'attention'}
        highlighted={
          isThisBlockStep &&
          ['qkv_proj', 'rope', 'attn_scores', 'causal_mask', 'softmax', 'weighted_v', 'o_proj'].includes(
            activeStep.stage
          )
        }
        onClick={() => onDrillToLevel(2, 'attention', blockIndex)}
      />
      <SlabModule
        position={[-0.2, 0, 0]}
        size={[0.62, 0.62, 0.9]}
        label="+"
        accentColor={COLORS.residual}
        highlighted={isThisBlockStep && activeStep.stage === 'residual_attn'}
        onClick={() => onSelectNode('residual_attn')}
      />
      <SlabModule
        position={[1.15, 0, 0]}
        size={[1.45, 0.85, 1.8]}
        label="RMSNorm 2"
        sublabel="Click → Lab"
        active={selectedNode === 'rms_ffn'}
        highlighted={isThisBlockStep && activeStep.stage === 'rms_ffn'}
        onClick={() => onDrillToLevel(3, 'rms_ffn', blockIndex, 'rmsnorm')}
      />
      <SlabModule
        position={[2.95, 0, 0]}
        size={[1.7, 1.2, 2.1]}
        label="SwiGLU FFN"
        sublabel={`d_ff=${config.ffnDim} · Drill`}
        active={selectedNode === 'swiglu'}
        highlighted={isThisBlockStep && activeStep.stage === 'swiglu'}
        onClick={() => onDrillToLevel(3, 'swiglu', blockIndex, 'swiglu')}
      />
      <SlabModule
        position={[4.3, 0, 0]}
        size={[0.62, 0.62, 0.9]}
        label="+"
        accentColor={COLORS.residual}
        highlighted={isThisBlockStep && activeStep.stage === 'residual_ffn'}
        onClick={() => onSelectNode('residual_ffn')}
      />
      <SlabModule
        position={[5.55, 0, 0]}
        size={[1.35, 0.9, 1.8]}
        label="Output y"
        sublabel={shape}
        onClick={() => onSelectNode('block')}
      />

      {showDataFlow && (
        <>
          <DataPulse start={[-4.5, 0, 0.5]} end={[-2.4, 0, 0.5]} speed={0.55} />
          <DataPulse start={[0.1, 0, 0.5]} end={[2.1, 0, 0.5]} speed={0.55} />
          <DataPulse start={[-4.2, 2.0, 0]} end={[-0.2, 2.0, 0]} color={COLORS.residual} speed={0.4} />
          <DataPulse start={[0.2, 2.0, 0]} end={[4.3, 2.0, 0]} color={COLORS.residual} speed={0.4} />
        </>
      )}
    </group>
  );
};

/* ---------------- LEVEL 2: INSIDE GQA ATTENTION ---------------- */
const Level2Attention: React.FC<{
  trace: TransformerTrace;
  blockIndex: number;
  selectedHead: number;
  activeStep: ForwardStep;
  showDataFlow: boolean;
  onSelectHead: (h: number) => void;
  onDrillToLevel: (level: ExplorerLevel, node?: NodeId, blockIdx?: number, lab?: LabId) => void;
}> = ({
  trace,
  blockIndex,
  selectedHead,
  activeStep,
  showDataFlow,
  onSelectHead,
  onDrillToLevel,
}) => {
  const { config } = trace;
  const headDim = getHeadDim(config);
  const groupSize = getKvGroupSize(config);
  const isThisBlockStep = activeStep.layerIndex === blockIndex;

  return (
    <group>
      {/* Q / K / V projection row */}
      <SlabModule
        position={[-5.2, 0, 0]}
        size={[1.3, 1.1, 1.5]}
        label="Normed x"
        sublabel={`[1,${config.seqLen},${config.dModel}]`}
      />

      <SlabModule
        position={[-3.3, 1.75, 0]}
        size={[1.6, 0.72, 1.4]}
        label="Q Projection"
        sublabel={`${config.nHeads} heads (d=${headDim})`}
        highlighted={isThisBlockStep && activeStep.stage === 'qkv_proj'}
        onClick={() => onDrillToLevel(4, 'attention', blockIndex)}
      />
      <SlabModule
        position={[-3.3, 0, 0]}
        size={[1.6, 0.72, 1.4]}
        label="K Projection"
        sublabel={`${config.nKvHeads} KV heads`}
        accentColor={COLORS.kv}
        highlighted={isThisBlockStep && activeStep.stage === 'qkv_proj'}
        onClick={() => onDrillToLevel(3, 'attention', blockIndex, 'gqa')}
      />
      <SlabModule
        position={[-3.3, -1.75, 0]}
        size={[1.6, 0.72, 1.4]}
        label="V Projection"
        sublabel={`${config.nKvHeads} KV heads`}
        accentColor={COLORS.kv}
        highlighted={isThisBlockStep && activeStep.stage === 'qkv_proj'}
        onClick={() => onDrillToLevel(3, 'attention', blockIndex, 'gqa')}
      />

      {/* Lines from x to QKV */}
      <Line points={[[-4.55, 0, 0], [-4.1, 1.75, 0]]} color={COLORS.edge} lineWidth={1.2} />
      <Line points={[[-4.55, 0, 0], [-4.1, 0, 0]]} color={COLORS.edge} lineWidth={1.2} />
      <Line points={[[-4.55, 0, 0], [-4.1, -1.75, 0]]} color={COLORS.edge} lineWidth={1.2} />

      {/* RoPE on Q & K only */}
      <SlabModule
        position={[-1.25, 0.9, 0]}
        size={[1.35, 1.85, 1.3]}
        label="RoPE (Q & K)"
        sublabel="Click → Lab"
        highlighted={isThisBlockStep && activeStep.stage === 'rope'}
        onClick={() => onDrillToLevel(3, 'rope', blockIndex, 'rope')}
      />
      <Line points={[[-2.5, 1.75, 0], [-1.95, 1.35, 0]]} color={COLORS.edge} lineWidth={1.2} />
      <Line points={[[-2.5, 0, 0], [-1.95, 0.45, 0]]} color={COLORS.kv} lineWidth={1.2} />

      {/* Individual GQA head lanes */}
      {Array.from({ length: config.nHeads }, (_, h) => {
        const y = (h - (config.nHeads - 1) / 2) * 0.92;
        const kvIdx = Math.floor(h / groupSize);
        const isSel = h === selectedHead;
        return (
          <group key={h}>
            <SlabModule
              position={[0.7, y, 0]}
              size={[1.35, 0.62, 0.95]}
              label={`Head ${h}`}
              sublabel={`KV#${kvIdx}`}
              active={isSel}
              showLabel={true}
              onClick={() => onSelectHead(h)}
            />
            <Line
              points={[[-0.55, 0.9, 0], [0.02, y, 0]]}
              color={isSel ? COLORS.accent : COLORS.edge}
              lineWidth={isSel ? 1.8 : 1}
            />
          </group>
        );
      })}

      {/* Attention Math stages */}
      <SlabModule
        position={[2.6, 0.75, 0]}
        size={[1.45, 0.78, 1.25]}
        label="QKᵀ / √d_h"
        sublabel="Causal Mask"
        highlighted={isThisBlockStep && (activeStep.stage === 'attn_scores' || activeStep.stage === 'causal_mask')}
        onClick={() => onDrillToLevel(3, 'attention', blockIndex, 'causal-attention')}
      />
      <SlabModule
        position={[2.6, -0.75, 0]}
        size={[1.45, 0.78, 1.25]}
        label="Softmax × V"
        sublabel="Heatmap Lab"
        highlighted={isThisBlockStep && (activeStep.stage === 'softmax' || activeStep.stage === 'weighted_v')}
        onClick={() => onDrillToLevel(3, 'attention', blockIndex, 'causal-attention')}
      />
      <Line points={[[1.38, 0, 0], [1.88, 0.75, 0]]} color={COLORS.edge} lineWidth={1.2} />
      <Line points={[[2.6, 0.36, 0], [2.6, -0.36, 0]]} color={COLORS.accent} lineWidth={1.4} />
      {/* V bypass line */}
      <Line
        points={[
          [-2.5, -1.75, 0],
          [1.88, -1.75, 0],
          [1.88, -0.75, 0],
        ]}
        color={COLORS.kv}
        lineWidth={1.4}
      />

      {/* Concat + W_O */}
      <SlabModule
        position={[4.75, 0, 0]}
        size={[1.65, 1.05, 1.5]}
        label="Concat + W_O"
        sublabel={`[1,${config.seqLen},${config.dModel}]`}
        highlighted={isThisBlockStep && activeStep.stage === 'o_proj'}
        onClick={() => onDrillToLevel(4, 'attention', blockIndex)}
      />
      <Line points={[[3.33, -0.75, 0], [3.92, 0, 0]]} color={COLORS.edge} lineWidth={1.2} />

      {showDataFlow && (
        <>
          <DataPulse start={[-2.5, 1.75, 0.35]} end={[-1.9, 1.3, 0.35]} speed={0.65} />
          <DataPulse start={[-2.5, -1.75, 0.35]} end={[1.85, -1.75, 0.35]} color={COLORS.kv} speed={0.5} />
          <DataPulse start={[3.35, -0.7, 0.35]} end={[3.95, 0, 0.35]} speed={0.65} />
        </>
      )}
    </group>
  );
};

/* ---------------- WebGL Error Boundary ---------------- */
class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const TransformerScene: React.FC<SceneProps> = (props) => {
  const { level, exploded, trace } = props;

  const cameraTarget = useMemo<{ pos: [number, number, number]; lookAt: [number, number, number] }>(() => {
    if (level === 0) {
      const dist = 10.5 + trace.config.nLayers * 1.1 + (exploded ? 2.2 : 0);
      return { pos: [dist * 0.65, dist * 0.32, dist * 0.92], lookAt: [0, 0, 0] };
    }
    if (level === 1) {
      return { pos: [0.2, 2.2, 11.8], lookAt: [0, 0.35, 0] };
    }
    return { pos: [0, 1.2, 11.2], lookAt: [0, 0, 0] };
  }, [level, exploded, trace.config.nLayers]);

  return (
    <WebGLErrorBoundary
      fallback={
        <div className="flex h-full items-center justify-center bg-[#0a0a0a] p-6 text-center">
          <div className="max-w-sm border border-[#242421] bg-[#111110] p-6">
            <p className="font-mono text-xs uppercase tracking-widest text-[#c8ff00]">
              WebGL Unavailable
            </p>
            <p className="mt-2 text-sm text-[#9b988e]">
              Switch to the interactive 2D Architecture View using the toolbar toggle.
            </p>
          </div>
        </div>
      }
    >
      <div className="h-full w-full bg-[#090908]">
        <Canvas
          camera={{ fov: 42, near: 0.1, far: 100, position: cameraTarget.pos }}
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[COLORS.bg]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 14, 12]} intensity={1.1} color="#f5f3ea" />
          <directionalLight position={[-10, -4, -8]} intensity={0.35} color="#c8ff00" />
          <gridHelper args={[28, 28, '#1e1e1b', '#141412']} position={[0, -5.2, 0]} />

          <CameraRig
            targetPos={cameraTarget.pos}
            lookAt={cameraTarget.lookAt}
            resetSignal={props.resetSignal}
          />

          {level === 0 && (
            <Level0Model
              trace={props.trace}
              blockIndex={props.blockIndex}
              selectedNode={props.selectedNode}
              activeStep={props.activeStep}
              exploded={props.exploded}
              showShapes={props.showShapes}
              showConcreteShapes={props.showConcreteShapes}
              showDataFlow={props.showDataFlow}
              onSelectNode={props.onSelectNode}
              onDrillToLevel={props.onDrillToLevel}
            />
          )}

          {level === 1 && (
            <Level1Block
              trace={props.trace}
              blockIndex={props.blockIndex}
              selectedNode={props.selectedNode}
              activeStep={props.activeStep}
              showShapes={props.showShapes}
              showConcreteShapes={props.showConcreteShapes}
              showDataFlow={props.showDataFlow}
              onSelectNode={props.onSelectNode}
              onDrillToLevel={props.onDrillToLevel}
            />
          )}

          {level === 2 && (
            <Level2Attention
              trace={props.trace}
              blockIndex={props.blockIndex}
              selectedHead={props.selectedHead}
              activeStep={props.activeStep}
              showDataFlow={props.showDataFlow}
              onSelectHead={props.onSelectHead}
              onDrillToLevel={props.onDrillToLevel}
            />
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
