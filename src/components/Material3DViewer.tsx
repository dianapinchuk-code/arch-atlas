import {
  Component,
  memo,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Layers, Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import { useInspector } from '../context/InspectorContext';
import type { CompositionItem, Material } from '../types/material';

interface WebGLErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function getDimensions(shape: Material['shape']): [number, number, number] {
  switch (shape) {
    case 'brick':
      return [2.5, 0.72, 1.22];
    case 'block':
      return [2.1, 1.35, 1.35];
    case 'beam':
      return [2.8, 0.75, 0.75];
    case 'slab':
      return [2.3, 0.55, 1.75];
    case 'pane':
      return [2.2, 1.7, 0.14];
  }
}

function createProceduralTexture(
  baseHex: string,
  shape: Material['shape'],
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (shape === 'beam') {
    ctx.strokeStyle = 'rgba(35, 20, 8, 0.16)';
    for (let y = 0; y < 256; y += 6) {
      ctx.lineWidth = (y % 18 === 0 ? 2 : 1);
      ctx.beginPath();
      ctx.moveTo(0, y + Math.sin(y * 0.1) * 3);
      ctx.bezierCurveTo(85, y - 4, 170, y + 5, 256, y);
      ctx.stroke();
    }
  } else {
    // Пористість і мінеральне зерно для цегли, каменю, бетону
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const dotCount = shape === 'pane' ? 120 : 1800;
    for (let i = 0; i < dotCount; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
const size = 1 + rand() * (shape === 'slab' ? 4 : 2.5);
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(255,255,255,0.11)' : 'rgba(20,16,12,0.15)';
      ctx.fillRect(x, y, size, size);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface SpecimenMeshProps {
  shape: Material['shape'];
  colorHex: string;
  roughness: number;
  composition: CompositionItem[];
  explodedView: boolean;
  autoRotate: boolean;
  yawOffsetDeg: number;
}

function SpecimenMesh({
  shape,
  colorHex,
  roughness,
  composition,
  explodedView,
  autoRotate,
  yawOffsetDeg,
}: SpecimenMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const dimensions = useMemo(() => getDimensions(shape), [shape]);
  const texture = useMemo(
    () => createProceduralTexture(colorHex, shape),
    [colorHex, shape],
  );

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y = (yawOffsetDeg * Math.PI) / 180 + 0.45;
    }
  }, [yawOffsetDeg]);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  const isGlass = shape === 'pane';

  if (explodedView && composition.length > 0) {
    const [w, totalH, d] = dimensions;
    const gap = 0.24;
    const stackSpan = Math.max(totalH * 1.4, 1.3) + gap * (composition.length - 1);
    let currentY = -stackSpan / 2;

    return (
      <group ref={groupRef} rotation={[0.22, 0.45, 0]}>
        {composition.map((layer) => {
          const layerH = Math.max(0.14, (layer.percentage / 100) * Math.max(totalH * 1.4, 1.3));
          const centerY = currentY + layerH / 2;
          currentY += layerH + gap;

          return (
            <mesh key={layer.component} position={[0, centerY, 0]} castShadow>
              <boxGeometry args={[w, layerH, d]} />
              <meshStandardMaterial
                color={layer.color}
                roughness={0.65}
                metalness={0.05}
              />
            </mesh>
          );
        })}
      </group>
    );
  }

  return (
    <group ref={groupRef} rotation={[0.22, 0.45, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={dimensions} />
        <meshStandardMaterial
          map={texture ?? undefined}
          color={texture ? '#ffffff' : colorHex}
          roughness={roughness}
          metalness={isGlass ? 0.15 : 0.04}
          transparent={isGlass}
          opacity={isGlass ? 0.72 : 1}
        />
      </mesh>
    </group>
  );
}

interface Material3DViewerProps {
  material: Material;
  activeColorHex?: string;
  activeRoughness?: number;
  activeLabel?: string;
}

export const Material3DViewer = memo(function Material3DViewer({
  material,
  activeColorHex,
  activeRoughness = 0.82,
  activeLabel,
}: Material3DViewerProps) {
  const {
    state,
    toggleAutoRotate,
    toggleExplodedView,
    rotateBy,
    resetView,
  } = useInspector();

  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const colorToRender = activeColorHex ?? material.colorHex;
  const label = activeLabel ? `${material.name} — ${activeLabel}` : material.name;

  const handleReset = () => {
    resetView();
    controlsRef.current?.reset();
  };

  return (
    <section aria-label={`Інтерактивний 3D-зразок: ${label}`} className="relative">
      <div
        role="img"
        aria-label={`Тривимірна модель матеріалу ${label}. Використовуйте мишу для обертання або кнопки керування нижче.`}
        className="h-[320px] w-full cursor-grab active:cursor-grabbing sm:h-[380px]"
      >
        <WebGLErrorBoundary
          fallback={
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-sand-border bg-sand-card p-6 text-center">
              <div
                className="mb-3 h-24 w-44 rounded-lg shadow-md"
                style={{ backgroundColor: colorToRender }}
              />
              <p className="text-sm text-ink-muted">
                3D-перегляд недоступний у поточному середовищі. Показано зразок кольору: {label}.
              </p>
            </div>
          }
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 1.35, 3.8], fov: 40 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={1.1} />
            <directionalLight position={[4, 6, 4]} intensity={1.6} />
            <directionalLight position={[-4, -2, -3]} intensity={0.45} />
            <SpecimenMesh
              shape={material.shape}
              colorHex={colorToRender}
              roughness={activeRoughness}
              composition={material.composition}
              explodedView={state.explodedView}
              autoRotate={state.autoRotate}
              yawOffsetDeg={state.yawOffsetDeg}
            />
            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              minDistance={2.4}
              maxDistance={6.5}
            />
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      {/* Легенда шарів у режимі розбору складу */}
      {state.explodedView && (
        <div className="mb-3 flex flex-wrap justify-center gap-2">
          {material.composition.map((item) => (
            <span
              key={item.component}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-border bg-sand-card px-2.5 py-1 text-xs font-medium text-ink"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.component.split('(')[0]?.trim()} — {item.percentage}%
            </span>
          ))}
        </div>
      )}

      {/* Доступна панель керування 3D */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => rotateBy(-45)}
          aria-label="Повернути модель вліво на 45 градусів"
          className="inline-flex items-center gap-1.5 rounded-lg border border-sand-border bg-sand-card px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          -45°
        </button>

        <button
          type="button"
          onClick={() => rotateBy(45)}
          aria-label="Повернути модель вправо на 45 градусів"
          className="inline-flex items-center gap-1.5 rounded-lg border border-sand-border bg-sand-card px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ink"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          +45°
        </button>

        <button
          type="button"
          onClick={toggleAutoRotate}
          aria-pressed={state.autoRotate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sand-border bg-sand-card px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ink"
        >
          {state.autoRotate ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Пауза
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Обертати
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleExplodedView}
          aria-pressed={state.explodedView}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            state.explodedView
              ? 'border-terracotta bg-terracotta text-white'
              : 'border-sand-border bg-sand-card text-ink hover:border-ink'
          }`}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          {state.explodedView ? 'Зібрати блок' : 'Розібрати склад'}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-sand-border bg-sand-card px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-ink hover:text-ink"
        >
          Скинути
        </button>
      </div>
    </section>
  );
});