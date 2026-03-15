"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ─── Shaders ──────────────────────────────────────────────────────────────────

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vFog;

  void main() {
    vUv = uv;

    vec4 worldPos  = modelMatrix * vec4(position, 1.0);
    vec4 mvPos     = modelViewMatrix * vec4(position, 1.0);
    gl_Position    = projectionMatrix * mvPos;

    // Fog: 0 = near camera, 1 = far
    float dist = length(worldPos.xz);
    vFog = clamp(dist / 28.0, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3  uGridColor;
  uniform float uLineWidth;
  uniform float uSpeed;

  varying vec2  vUv;
  varying float vFog;

  // Returns 1.0 on a grid line, 0.0 elsewhere
  float gridLine(float coord, float lineWidth) {
    float f = abs(fract(coord - 0.5) - 0.5);
    float df = fwidth(f);
    return 1.0 - smoothstep(lineWidth - df, lineWidth + df, f);
  }

  void main() {
    // Scroll UVs forward in time to simulate movement toward camera
    vec2 scrolledUv = vUv;
    scrolledUv.y = fract(vUv.y - uTime * uSpeed);

    // Perspective distortion: tighter grid near horizon
    float perspectiveUvX = vUv.x;
    float perspectiveUvY = scrolledUv.y;

    float lineWidth = uLineWidth;

    float gx = gridLine(perspectiveUvX * 20.0, lineWidth);
    float gy = gridLine(perspectiveUvY * 20.0, lineWidth);

    float grid = max(gx, gy);

    // Subtle wave ripple on grid
    float wave = sin(vUv.x * 15.0 + uTime * 1.5) * 0.03
               + sin(vUv.y * 8.0  - uTime * 2.0) * 0.03;
    grid = clamp(grid + wave * (1.0 - vFog), 0.0, 1.0);

    // Fade with distance (horizon fog)
    float alpha = grid * (1.0 - vFog * vFog) * 0.85;

    // Extra bright on vertical lines (accent)
    float brightAccent = gx * 0.3;
    vec3 color = uGridColor + brightAccent;

    gl_FragColor = vec4(color, alpha);
  }
`;

// ─── Component ─────────────────────────────────────────────────────────────────

export default function NeonGrid() {
  const materialRef = useRef(null);

  // useRef because uniforms are intentionally mutated each frame
  const uniformsRef = useRef({
    uTime:      { value: 0 },
    uGridColor: { value: new THREE.Color("#ff2d6b") },
    uLineWidth: { value: 0.04 },
    uSpeed:     { value: 0.18 },
  });
  const uniforms = uniformsRef.current;

  // Large plane tilted to be the "floor"
  const geometryRef = useRef(new THREE.PlaneGeometry(60, 60, 1, 1));

  useEffect(() => {
    return () => geometryRef.current.dispose();
  }, []);

  useFrame((_, delta) => {
    if (!materialRef.current) return;
    uniforms.uTime.value += delta;
  });

  return (
    <mesh
      geometry={geometryRef.current}
      rotation={[-Math.PI / 2.5, 0, 0]}
      position={[0, -2.2, -4]}
    >
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
