"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles, OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

type BalanceState = "balanced" | "left" | "right";

function JusticeScalesModel({
  balanceState,
  onToggleBalance,
  followCursor,
  pointerRef,
}: {
  balanceState: BalanceState;
  onToggleBalance?: () => void;
  followCursor: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Group>(null);
  const leftPanRef = useRef<THREE.Group>(null);
  const rightPanRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);
  const { viewport } = useThree();

  // GSAP animation when balanceState changes explicitly
  useEffect(() => {
    if (followCursor || !beamRef.current || !leftPanRef.current || !rightPanRef.current) return;

    const targetAngle =
      balanceState === "left" ? 0.16 : balanceState === "right" ? -0.16 : 0;

    gsap.to(beamRef.current.rotation, {
      z: targetAngle,
      duration: 1.1,
      ease: "elastic.out(1, 0.45)",
    });

    gsap.to(leftPanRef.current.rotation, {
      z: -targetAngle,
      duration: 1.1,
      ease: "elastic.out(1, 0.45)",
    });
    gsap.to(rightPanRef.current.rotation, {
      z: -targetAngle,
      duration: 1.1,
      ease: "elastic.out(1, 0.45)",
    });
  }, [balanceState, followCursor]);

  useEffect(() => {
    if (followCursor || !rootRef.current) return;
    gsap.to(rootRef.current.scale, {
      x: hovered ? 1.04 : 1,
      y: hovered ? 1.04 : 1,
      z: hovered ? 1.04 : 1,
      duration: 0.35,
      ease: "power2.out",
    });
  }, [hovered, followCursor]);

  useFrame((state, delta) => {
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.25;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.6) * 0.12 + 0.35;
    }

    if (followCursor && rootRef.current) {
      const baseX = viewport.width > 6 ? 1.35 : 0;
      const targetPosX = baseX + px * 0.45;
      const targetPosY = -0.3 + py * 0.28;
      const targetRotY = px * 0.55;
      const targetRotX = -py * 0.22;

      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPosX,
        0.06
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY,
        0.06
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.07
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.07
      );

      // Gently tilt the balance beam with horizontal cursor movement
      if (beamRef.current && leftPanRef.current && rightPanRef.current) {
        const beamTilt = -px * 0.14;
        beamRef.current.rotation.z = THREE.MathUtils.lerp(
          beamRef.current.rotation.z,
          beamTilt,
          0.08
        );
        leftPanRef.current.rotation.z = -beamRef.current.rotation.z;
        rightPanRef.current.rotation.z = -beamRef.current.rotation.z;
      }

      if (cursorLightRef.current) {
        cursorLightRef.current.position.x = THREE.MathUtils.lerp(
          cursorLightRef.current.position.x,
          px * 3.5,
          0.1
        );
        cursorLightRef.current.position.y = THREE.MathUtils.lerp(
          cursorLightRef.current.position.y,
          py * 2.5 + 1,
          0.1
        );
      }
    }
  });

  const brassMaterial = (
    <meshStandardMaterial
      color="#c88a1e"
      metalness={0.82}
      roughness={0.24}
    />
  );

  const navyMaterial = (
    <meshStandardMaterial
      color="#0f2342"
      metalness={0.35}
      roughness={0.45}
    />
  );

  return (
    <>
      {followCursor && (
        <pointLight
          ref={cursorLightRef}
          position={[0, 1, 3]}
          intensity={1.6}
          color="#f59e0b"
        />
      )}
      <group
        ref={rootRef}
        position={[0, -0.35, 0]}
        scale={followCursor ? 1.12 : 1}
        onPointerOver={() => {
          if (followCursor) return;
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (followCursor) return;
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (followCursor || !onToggleBalance) return;
          e.stopPropagation();
          onToggleBalance();
        }}
      >
        {/* Stepped Institutional Base */}
        <mesh position={[0, -1.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 1.1, 0.18, 32]} />
          {navyMaterial}
        </mesh>
        <mesh position={[0, -1.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.8, 0.14, 32]} />
          {brassMaterial}
        </mesh>

        {/* Central Fluted Pillar */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.13, 2.0, 24]} />
          {brassMaterial}
        </mesh>

        {/* Pillar Collar */}
        <mesh position={[0, 0.95, 0]}>
          <torusGeometry args={[0.14, 0.035, 16, 32]} />
          {brassMaterial}
        </mesh>

        {/* Crown Finial */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#f59e0b"
            metalness={0.9}
            roughness={0.15}
            emissive="#b45309"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Orbital Institutional Ring */}
        <mesh ref={ringRef} position={[0, 0.15, 0]} rotation={[0.35, 0, 0]}>
          <torusGeometry args={[1.55, 0.018, 16, 64]} />
          <meshStandardMaterial
            color="#e67e22"
            metalness={0.7}
            roughness={0.25}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* Tilting Crossbeam */}
        <group ref={beamRef} position={[0, 0.92, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 2.4, 20]} />
            {brassMaterial}
          </mesh>
          {/* Beam End Caps */}
          <mesh position={[-1.22, 0, 0]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            {brassMaterial}
          </mesh>
          <mesh position={[1.22, 0, 0]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            {brassMaterial}
          </mesh>

          {/* Left Scale Pan */}
          <group ref={leftPanRef} position={[-1.12, 0, 0]}>
            <mesh position={[-0.14, -0.45, 0.08]} rotation={[0.12, 0, -0.22]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0.14, -0.45, 0.08]} rotation={[0.12, 0, 0.22]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.45, -0.16]} rotation={[-0.22, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.9, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.28, 0.08, 32]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.84, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.02, 32]} />
              {navyMaterial}
            </mesh>
          </group>

          {/* Right Scale Pan */}
          <group ref={rightPanRef} position={[1.12, 0, 0]}>
            <mesh position={[-0.14, -0.45, 0.08]} rotation={[0.12, 0, -0.22]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0.14, -0.45, 0.08]} rotation={[0.12, 0, 0.22]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.45, -0.16]} rotation={[-0.22, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.92, 8]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.9, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.28, 0.08, 32]} />
              {brassMaterial}
            </mesh>
            <mesh position={[0, -0.84, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.02, 32]} />
              {navyMaterial}
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}

export function Scales3DScene({
  variant = "background",
}: {
  variant?: "card" | "background";
}) {
  const [balanceState, setBalanceState] = useState<BalanceState>("balanced");
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const bgContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== "background") return;

    const handlePointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerRef.current.x = x;
      pointerRef.current.y = y;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [variant]);

  // Subtle GSAP fade-in for background canvas
  useEffect(() => {
    if (variant !== "background" || !bgContainerRef.current) return;
    gsap.fromTo(
      bgContainerRef.current,
      { opacity: 0 },
      { opacity: 0.42, duration: 1.2, ease: "power2.out" }
    );
  }, [variant]);

  function handleCycleBalance() {
    setBalanceState((prev) =>
      prev === "balanced" ? "left" : prev === "left" ? "right" : "balanced"
    );
  }

  if (variant === "background") {
    return (
      <div
        ref={bgContainerRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.45, 5.2], fov: 44 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff7ed" />
          <pointLight position={[-3, 2, 3]} intensity={1.1} color="#f59e0b" />
          <pointLight position={[3, -2, 2]} intensity={0.8} color="#1e3a8a" />

          <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.18}>
            <JusticeScalesModel
              balanceState={balanceState}
              followCursor={true}
              pointerRef={pointerRef}
            />
          </Float>

          <Sparkles
            count={22}
            scale={6}
            size={1.4}
            speed={0.25}
            color="#d97706"
            opacity={0.45}
          />
        </Canvas>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[360px] bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 rounded-sm border border-navy-800 overflow-hidden shadow-inner">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 4.6], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.6}
          color="#fff7ed"
          castShadow
        />
        <pointLight position={[-3, 2, 3]} intensity={1.1} color="#f59e0b" />
        <pointLight position={[3, -2, -2]} intensity={0.7} color="#60a5fa" />

        <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.25}>
          <JusticeScalesModel
            balanceState={balanceState}
            onToggleBalance={handleCycleBalance}
            followCursor={false}
            pointerRef={pointerRef}
          />
        </Float>

        <Sparkles
          count={28}
          scale={4.5}
          size={1.6}
          speed={0.35}
          color="#f59e0b"
          opacity={0.5}
        />

        <ContactShadows
          position={[0, -1.6, 0]}
          opacity={0.45}
          scale={5}
          blur={2.2}
          far={3}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.85}
          autoRotate
          autoRotateSpeed={0.55}
        />
      </Canvas>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <span className="text-[11px] font-medium text-parchment-200/90 bg-navy-950/75 backdrop-blur-sm px-2.5 py-1 rounded-sm border border-navy-700/80">
          Drag to rotate • Click scales
        </span>
        <div className="flex items-center gap-1 pointer-events-auto">
          {(["left", "balanced", "right"] as const).map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => setBalanceState(state)}
              className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-sm border transition-colors ${
                balanceState === state
                  ? "bg-saffron-500 text-white border-saffron-400"
                  : "bg-navy-950/80 text-parchment-200 border-navy-700 hover:border-saffron-500"
              }`}
            >
              {state === "balanced" ? "Equilibrium" : state}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
