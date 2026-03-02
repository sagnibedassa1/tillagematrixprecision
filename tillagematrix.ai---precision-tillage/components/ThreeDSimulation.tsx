
/// <reference types="@react-three/fiber" />
import React, { useMemo, useState, useRef, useEffect, useCallback, Suspense } from 'react';

// Use constant elements to bypass JSX intrinsic elements lint errors
const Group = 'group' as any;
const Mesh = 'mesh' as any;
const BoxGeometry = 'boxGeometry' as any;
const CylinderGeometry = 'cylinderGeometry' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const InstancedMesh = 'instancedMesh' as any;
const AmbientLight = 'ambientLight' as any;
const SpotLight = 'spotLight' as any;
const DirectionalLight = 'directionalLight' as any;
const PointLight = 'pointLight' as any;
const SphereGeometry = 'sphereGeometry' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;
const Primitive = 'primitive' as any;

import { Canvas, useFrame, ThreeElements } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, PerformanceMonitor, MeshDistortMaterial, useCursor } from '@react-three/drei';
import { SimulationParams } from '../types';
import * as THREE from 'three';
import { Layers, Activity, Play, Pause, RotateCcw, Gauge, Move, Wind, Zap, MousePointer2, Eye } from 'lucide-react';

interface Props {
  params: SimulationParams;
}

type ViewMode = 'standard' | 'velocity' | 'displacement' | 'stress';

// --- Machine Actor Component ---
const MachineActor = ({ positionZ, isPlaying, tillageType }: { positionZ: number, isPlaying: boolean, tillageType: string }) => {
  const groupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    if (groupRef.current) {
      // Smooth movement interpolation if needed, or just set position
      groupRef.current.position.z = positionZ;
      
      // Dynamics
      const bounce = Math.sin(state.clock.elapsedTime * 20) * 0.02;
      groupRef.current.position.y = 0.5 + (isPlaying ? bounce : 0);
      groupRef.current.rotation.x = isPlaying ? 0.05 : 0;
      
      // Wheel rotation
      if (isPlaying) {
          wheelRefs.current.forEach(w => {
              if (w) w.rotation.x -= 0.2;
          });
      }
    }
  });

  return (
    <Group ref={groupRef}>
      {/* Tractor Body */}
      <Mesh position={[0, 0.6, -0.5]} castShadow>
        <BoxGeometry args={[0.7, 0.6, 0.8]} />
        <MeshStandardMaterial color="#3b82f6" roughness={0.2} metalness={0.5} />
      </Mesh>
      <Mesh position={[0, 0.3, 0.2]} castShadow>
        <BoxGeometry args={[0.65, 0.4, 1.2]} />
        <MeshStandardMaterial color="#1d4ed8" roughness={0.5} />
      </Mesh>
      
      {/* Cabin Window */}
      <Mesh position={[0, 0.7, -0.5]}>
         <BoxGeometry args={[0.71, 0.3, 0.5]} />
         <MeshStandardMaterial color="#93c5fd" transparent opacity={0.6} />
      </Mesh>

      {/* Wheels */}
      <Group>
        {/* Rear Large */}
        <Mesh ref={el => { if (el) wheelRefs.current[0] = el }} position={[-0.5, 0.3, -0.5]} rotation={[0, 0, Math.PI/2]}>
          <CylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
          <MeshStandardMaterial color="#1e293b" />
        </Mesh>
        <Mesh ref={el => { if (el) wheelRefs.current[1] = el }} position={[0.5, 0.3, -0.5]} rotation={[0, 0, Math.PI/2]}>
          <CylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
          <MeshStandardMaterial color="#1e293b" />
        </Mesh>
        {/* Front Small */}
        <Mesh ref={el => { if (el) wheelRefs.current[2] = el }} position={[-0.45, 0.2, 0.6]} rotation={[0, 0, Math.PI/2]}>
          <CylinderGeometry args={[0.2, 0.2, 0.2, 16]} />
          <MeshStandardMaterial color="#1e293b" />
        </Mesh>
        <Mesh ref={el => { if (el) wheelRefs.current[3] = el }} position={[0.45, 0.2, 0.6]} rotation={[0, 0, Math.PI/2]}>
          <CylinderGeometry args={[0.2, 0.2, 0.2, 16]} />
          <MeshStandardMaterial color="#1e293b" />
        </Mesh>
      </Group>

      {/* Implement / Tool */}
      <Group position={[0, 0.2, 1.0]}>
         <Mesh rotation={[Math.PI/2, 0, 0]}>
             <CylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
             <MeshStandardMaterial color="#64748b" />
         </Mesh>
         {/* Tillage Blades/Discs */}
         <Mesh position={[0, -0.2, 0.2]}>
             <BoxGeometry args={[1.2, 0.1, 0.2]} />
             <MeshStandardMaterial color="#ef4444" />
         </Mesh>
      </Group>
    </Group>
  );
};

// --- Engineering Terrain Component ---
const EngineeringTerrain = ({ params, viewMode, machineZ }: { params: SimulationParams, viewMode: ViewMode, machineZ: number }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 900; // 30x30 grid
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = useMemo(() => new Float32Array(count * 3), [count]);
  
  // Base properties
  const gridData = useMemo(() => {
    const data = [];
    const size = 30;
    const spacing = 0.4;
    const offset = (size * spacing) / 2;
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const x = (i * spacing) - offset;
            const z = (j * spacing) - offset;
            // Original Y with some terrain noise
            const y = (Math.sin(x * 0.5) + Math.cos(z * 0.5)) * 0.1 - 0.5;
            data.push({ x, y, z, baseColor: new THREE.Color() });
        }
    }
    return data;
  }, []);

  // Determine soil base color
  const baseSoilColor = useMemo(() => {
     const c = new THREE.Color();
     if (params.soil === 'Clay Loam') c.set('#5d4037');
     else if (params.soil === 'Sandy Loam') c.set('#8d6e63');
     else c.set('#795548');
     return c;
  }, [params.soil]);

  useFrame(() => {
    if (!meshRef.current) return;

    let idx = 0;
    const machineInfluenceRadius = 1.5;

    for (let i = 0; i < gridData.length; i++) {
        const { x, y, z } = gridData[i];
        
        // Calculate physics relative to machine
        const distToMachine = Math.sqrt(Math.pow(x, 2) + Math.pow(z - machineZ, 2));
        const isBehind = z < machineZ; // Machine moves towards +Z (visually adjusted) ? No, let's say moves -Z to +Z
        // Let's assume machine moves from -5 to +5.
        // Actually for this viz, let's say machine is at machineZ.
        
        const isProcessed = z < machineZ; // Soil behind machine
        const isUnder = Math.abs(z - machineZ) < 0.5 && Math.abs(x) < 0.8;
        
        // 1. Position Update (Displacement)
        let currentY = y;
        let scale = 1;

        if (isProcessed) {
             // Tilled soil fluff
             const fluffFactor = params.tillage.includes('Deep') ? 0.3 : 0.15;
             currentY = y + fluffFactor;
             scale = 1.1; // Expand
        } else if (isUnder) {
             // Compression
             currentY = y - 0.05;
        }

        dummy.position.set(x, currentY, z);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx, dummy.matrix);

        // 2. Color Update (View Modes)
        const color = new THREE.Color();
        
        if (viewMode === 'velocity') {
            // High velocity under machine, zero elsewhere
            if (isUnder) color.setHSL(0.6, 1, 0.5); // Blue/Cyan (Moving)
            else if (isProcessed) color.setHSL(0.6, 0.2, 0.2); // Settled
            else color.set(baseSoilColor);
        } else if (viewMode === 'displacement') {
            // High displacement = Red/Orange
            if (isProcessed) {
                const intensity = params.tillage.includes('Deep') ? 0.0 : 0.1; // Redder for deep
                color.setHSL(intensity, 0.8, 0.5); 
            } else {
                color.set(baseSoilColor).multiplyScalar(0.5); // Darker undisturbed
            }
        } else if (viewMode === 'stress') {
            // Stress high under machine and for compacted soil
            if (isUnder) color.setHSL(0.0, 1, 0.5); // Red (Max Stress)
            else if (isProcessed) color.setHSL(0.3, 0.5, 0.4); // Green (Relaxed/Tilled)
            else color.setHSL(0.1, 0.6, 0.3); // Orange (Native Compaction)
        } else {
            // Standard
            color.set(baseSoilColor);
            if (isProcessed) color.offsetHSL(0, 0, 0.1); // Slightly lighter
        }

        meshRef.current.setColorAt(idx, color);
        idx++;
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <InstancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <BoxGeometry args={[0.35, 0.35, 0.35]} />
      <MeshStandardMaterial roughness={0.8} metalness={0.1} />
    </InstancedMesh>
  );
};

// --- Fallback Component for WebGL/Asset Errors ---
const SimulationFallback = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center h-full w-full bg-slate-900 text-slate-400 p-8 text-center">
    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700">
      <Activity size={32} className="text-slate-500" />
    </div>
    <h3 className="text-lg font-semibold text-slate-200 mb-2">Simulation Engine Offline</h3>
    <p className="max-w-xs text-sm mb-6">{message}</p>
    <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
      <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
        <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Status</div>
        <div className="text-xs text-red-400 font-mono">Context Error</div>
      </div>
      <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
        <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Mode</div>
        <div className="text-xs text-amber-400 font-mono">2D Fallback</div>
      </div>
    </div>
  </div>
);

// --- Safe Environment Component ---
const SafeEnvironment = () => {
  return (
    <Suspense fallback={<AmbientLight intensity={0.5} />}>
      {/* We avoid presets that load external HDRs to prevent network timeouts */}
      <Environment background={false}>
        <Mesh scale={100}>
          <SphereGeometry args={[1, 64, 64]} />
          <MeshBasicMaterial color="#0f172a" side={THREE.BackSide} />
        </Mesh>
      </Environment>
    </Suspense>
  );
};

// --- Main Simulation Scene Wrapper ---
const SimulationScene = ({ 
    params, 
    viewMode, 
    isPlaying, 
    onProgress 
}: { 
    params: SimulationParams, 
    viewMode: ViewMode, 
    isPlaying: boolean,
    onProgress: (z: number) => void
}) => {
    const machineZ = useRef(-5);
    const direction = useRef(1);

    useFrame((state, delta) => {
        if (isPlaying) {
            const speed = 2.0;
            machineZ.current += speed * delta * direction.current;
            
            // Loop or clamp
            if (machineZ.current > 5) {
                machineZ.current = -5; // Reset loop
            }
            onProgress(machineZ.current);
        }
    });

    return (
        <>
            <AmbientLight intensity={0.6} />
            <DirectionalLight 
                position={[10, 20, 10]} 
                intensity={1.2} 
                castShadow 
                shadow-mapSize={[1024, 1024]} 
            />
            <PointLight position={[-10, 10, -10]} intensity={0.5} color="#4f46e5" />
            
            <SafeEnvironment />

            <MachineActor positionZ={machineZ.current} isPlaying={isPlaying} tillageType={params.tillage} />
            <EngineeringTerrain params={params} viewMode={viewMode} machineZ={machineZ.current} />
            
            <Grid 
                infiniteGrid 
                fadeDistance={20} 
                sectionColor="#4f46e5" 
                cellColor="#6366f1" 
                sectionThickness={1}
                cellThickness={0.5}
                position={[0, -0.6, 0]}
            />
        </>
    );
};

export const ThreeDSimulation: React.FC<Props> = ({ params }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('standard');
  const [machinePos, setMachinePos] = useState(-5);
  const [key, setKey] = useState(0); // For resetting the scene
  const [error, setError] = useState<string | null>(null);

  // Check for WebGL support on mount
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setError("WebGL is not supported in this browser or hardware acceleration is disabled.");
      }
    } catch (e) {
      setError("An error occurred while initializing the 3D graphics context.");
    }
  }, []);

  const handleReset = () => {
      setIsPlaying(false);
      setKey(prev => prev + 1); // Remounts scene to reset refs
      setMachinePos(-5);
  };

  if (error) {
    return <SimulationFallback message={error} />;
  }

  return (
    <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-slate-700 relative group select-none">
      
      {/* HUD: Left Info Panel */}
      <div className="absolute top-4 left-4 z-10 bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-white shadow-xl max-w-[200px]">
        <div className="flex items-center gap-2 mb-2 border-b border-white/10 pb-2">
            <Layers size={14} className="text-cyan-400" />
            <span className="font-bold text-xs tracking-wider">ENGINEERING TERRAIN</span>
        </div>
        <div className="space-y-2 text-[10px] text-slate-300">
            <div className="flex justify-between">
                <span>Soil Matrix</span>
                <span className="text-white font-mono">{params.soil}</span>
            </div>
            <div className="flex justify-between">
                <span>Tool</span>
                <span className="text-white font-mono">{params.tillage.split(' ')[0]}</span>
            </div>
            <div className="flex justify-between items-center">
                <span>Machine Z</span>
                <span className="text-cyan-400 font-mono bg-cyan-900/30 px-1 rounded">{machinePos.toFixed(1)}m</span>
            </div>
        </div>
      </div>

      {/* HUD: Bottom Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-black/80 backdrop-blur-md p-1.5 rounded-full border border-white/20 shadow-2xl">
        <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-3 rounded-full transition-all ${isPlaying ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} shadow-lg`}
            title={isPlaying ? "Pause Simulation" : "Start Simulation"}
        >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
        </button>
        
        <div className="w-px h-8 bg-white/20 mx-1"></div>

        <button 
            onClick={handleReset}
            className="p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            title="Reset Machine"
        >
            <RotateCcw size={18} />
        </button>
        
        <div className="w-px h-8 bg-white/20 mx-1"></div>

        {/* View Mode Toggles */}
        <div className="flex gap-1 bg-white/10 p-1 rounded-full">
            <button 
                onClick={() => setViewMode('standard')}
                className={`p-2 rounded-full transition-all ${viewMode === 'standard' ? 'bg-white text-black shadow-sm' : 'text-slate-400 hover:text-white'}`}
                title="Standard Render"
            >
                <Eye size={16} />
            </button>
            <button 
                onClick={() => setViewMode('velocity')}
                className={`p-2 rounded-full transition-all ${viewMode === 'velocity' ? 'bg-cyan-500 text-white shadow-sm' : 'text-slate-400 hover:text-cyan-400'}`}
                title="Velocity Heatmap"
            >
                <Wind size={16} />
            </button>
            <button 
                onClick={() => setViewMode('displacement')}
                className={`p-2 rounded-full transition-all ${viewMode === 'displacement' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-orange-400'}`}
                title="Displacement Map"
            >
                <Move size={16} />
            </button>
            <button 
                onClick={() => setViewMode('stress')}
                className={`p-2 rounded-full transition-all ${viewMode === 'stress' ? 'bg-red-500 text-white shadow-sm' : 'text-slate-400 hover:text-red-400'}`}
                title="Stress/Compaction Analysis"
            >
                <Activity size={16} />
            </button>
        </div>
      </div>

      {/* Legend (Dynamic based on View Mode) */}
      <div className="absolute top-4 right-4 z-10">
          <div className="bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-white shadow-xl transition-all">
             <div className="text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-400 flex items-center gap-2">
                 <Gauge size={12} />
                 {viewMode === 'standard' && 'Visual Mode'}
                 {viewMode === 'velocity' && 'Kinetic Energy'}
                 {viewMode === 'displacement' && 'Soil Disturbance'}
                 {viewMode === 'stress' && 'Compaction Stress'}
             </div>
             
             {viewMode === 'standard' ? (
                 <div className="text-xs text-slate-300">Realistic PBR Materials</div>
             ) : (
                 <div className="flex flex-col gap-1">
                     <div className="flex items-center gap-2">
                         <div className={`w-24 h-2 rounded bg-gradient-to-r ${
                             viewMode === 'velocity' ? 'from-slate-700 via-cyan-900 to-cyan-400' :
                             viewMode === 'displacement' ? 'from-slate-800 via-orange-900 to-orange-500' :
                             'from-emerald-900 via-yellow-900 to-red-500'
                         }`}></div>
                     </div>
                     <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                         <span>Low</span>
                         <span>High</span>
                     </div>
                 </div>
             )}
          </div>
      </div>

      <Canvas 
        key={key} // Force re-mount on reset
        camera={{ position: [8, 5, 8], fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        shadows
      >
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate={!isPlaying && viewMode === 'standard'}
          autoRotateSpeed={0.5}
        />
        
        <SimulationScene 
            params={params} 
            viewMode={viewMode} 
            isPlaying={isPlaying} 
            onProgress={setMachinePos}
        />
      </Canvas>
    </div>
  );
};
