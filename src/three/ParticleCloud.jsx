"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// ─── Constants ────────────────────────────────────────────────────────────────

const NEON_PINK = new THREE.Color("#ff2d6b");
const NEON_YELLOW = new THREE.Color("#f5e642");

const FORMATION_DURATION = 2.5; // seconds until text is fully formed
const VIBRATION_AMPLITUDE = 0.010; // used via string replace into GLSL
const MOUSE_RADIUS = 1.4;
const MOUSE_STRENGTH = 1.8;

// ─── Shaders ──────────────────────────────────────────────────────────────────

const vertexShader = /* glsl */ `
  attribute vec3 targetPosition;
  attribute vec3 randomOffset;
  attribute float colorMix;
  attribute float particleSize;

  uniform float uProgress;        // 0 → 1 formation progress
  uniform float uTime;
  uniform vec3  uMousePos;
  uniform float uMouseRadius;
  uniform float uMouseStrength;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    vColorMix = colorMix;

    // Lerp from scattered start to target (text) position
    vec3 scattered = position;
    vec3 target    = targetPosition;

    // Smooth ease-in-out progress
    float t = clamp(uProgress, 0.0, 1.0);
    float ease = t < 0.5
      ? 4.0 * t * t * t
      : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

    vec3 pos = mix(scattered, target, ease);

    // Vibration when near formation
    float vibAmount = ease * ease;
    pos.x += sin(uTime * 3.1 + randomOffset.x * 10.0) * VIBRATION_AMPLITUDE * vibAmount;
    pos.y += cos(uTime * 2.7 + randomOffset.y * 10.0) * VIBRATION_AMPLITUDE * vibAmount;
    pos.z += sin(uTime * 3.5 + randomOffset.z * 10.0) * VIBRATION_AMPLITUDE * 0.5 * vibAmount;

    // Mouse repulsion (only after text starts forming)
    if (ease > 0.1) {
      vec3 toMouse = pos - uMousePos;
      float dist   = length(toMouse);
      if (dist < uMouseRadius && dist > 0.001) {
        float force = (1.0 - dist / uMouseRadius);
        force = force * force;
        pos += normalize(toMouse) * force * uMouseStrength * ease;
      }
    }

    vAlpha = mix(0.3, 0.7, ease);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position     = projectionMatrix * mvPosition;

    // Size attenuation
    float dist2cam  = -mvPosition.z;
    gl_PointSize    = particleSize * (80.0 / dist2cam);
  }
`;

// Replace the GLSL constant with its numeric value in ALL occurrences
const vertexShaderFixed = vertexShader.replaceAll(
  "VIBRATION_AMPLITUDE",
  "0.018"
);

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    // Circular soft particle
    vec2 uv = gl_PointCoord - 0.5;
    float r  = length(uv);
    if (r > 0.5) discard;

    float alpha = smoothstep(0.5, 0.2, r) * vAlpha;
    vec3  color = mix(uColorA, uColorB, vColorMix);

    gl_FragColor = vec4(color, alpha * 0.6);
  }
`;

// ─── Text sampling ─────────────────────────────────────────────────────────────

/**
 * Samples ~count 2-D points from the rasterised text "zepper.me" on an
 * off-screen canvas.  Returns an array of {x, y} normalised to [-1, 1].
 */
function sampleTextPositions(count) {
  const W = 2048;
  const H = 512;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");

  // Clear
  ctx.clearRect(0, 0, W, H);

  // Use Orbitron if available in the document, otherwise fallback
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Try to detect Orbitron font
  const fontFamily = "Orbitron, 'Courier New', monospace";
  let fontSize = 200;
  ctx.font = `900 ${fontSize}px ${fontFamily}`;

  // Fit text to canvas width
  let textWidth = ctx.measureText("zepper.me").width;
  while (textWidth > W * 0.92 && fontSize > 20) {
    fontSize -= 2;
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    textWidth = ctx.measureText("zepper.me").width;
  }

  ctx.fillText("zepper.me", W / 2, H / 2);

  const imageData = ctx.getImageData(0, 0, W, H);
  const pixels = imageData.data;

  // Collect filled pixels (alpha > 128)
  const filled = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const alpha = pixels[(y * W + x) * 4 + 3];
      if (alpha > 128) {
        filled.push({ x, y });
      }
    }
  }

  if (filled.length === 0) {
    // Fallback: random positions on a horizontal band
    const fallback = [];
    for (let i = 0; i < count; i++) {
      fallback.push({
        x: (Math.random() * 2 - 1) * 3,
        y: (Math.random() * 0.4 - 0.2),
      });
    }
    return fallback;
  }

  // Subsample
  const step = Math.max(1, Math.floor(filled.length / count));
  const sampled = [];
  for (let i = 0; i < filled.length && sampled.length < count; i += step) {
    sampled.push(filled[i]);
  }

  // While we might be short, pad with random filled pixels
  while (sampled.length < count) {
    sampled.push(filled[Math.floor(Math.random() * filled.length)]);
  }

  // Shuffle so colour distribution looks organic
  for (let i = sampled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [sampled[i], sampled[j]] = [sampled[j], sampled[i]];
  }

  // Normalise to world space: roughly [-3, 3] x [-0.75, 0.75]
  const scaleX = 6.0 / W;
  const scaleY = 1.5 / H;

  return sampled.map(({ x, y }) => ({
    x: (x - W / 2) * scaleX,
    y: -(y - H / 2) * scaleY, // flip Y (canvas Y is down)
  }));
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ParticleCloud({ onFormed }) {
  const meshRef = useRef(null);
  const materialRef = useRef(null);
  const elapsedRef = useRef(0);
  const formedRef = useRef(false);

  // Mouse position in 3-D world space (on the z=0 plane)
  const mousePosRef = useRef(new THREE.Vector3(9999, 9999, 0));

  const { camera, size } = useThree();

  // Responsive particle count
  const particleCount = useMemo(() => {
    if (typeof window === "undefined") return 2000;
    return window.innerWidth < 768 ? 1500 : 4500;
  }, []);

  // Build geometry once text positions are available
  const [geometry, setGeometry] = useState(null);

  useEffect(() => {
    const targets = sampleTextPositions(particleCount);

    const geo = new THREE.BufferGeometry();

    const positions     = new Float32Array(particleCount * 3); // scattered start
    const targetPos     = new Float32Array(particleCount * 3); // text positions
    const randomOffsets = new Float32Array(particleCount * 3);
    const colorMix      = new Float32Array(particleCount);
    const sizes         = new Float32Array(particleCount);

    const SPREAD = 8;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Scattered start positions — random cloud
      positions[i3]     = (Math.random() * 2 - 1) * SPREAD;
      positions[i3 + 1] = (Math.random() * 2 - 1) * SPREAD * 0.6;
      positions[i3 + 2] = (Math.random() * 2 - 1) * SPREAD * 0.4;

      // Target text positions
      const t = targets[i];
      targetPos[i3]     = t.x;
      targetPos[i3 + 1] = t.y;
      targetPos[i3 + 2] = 0;

      // Random phase offsets for vibration
      randomOffsets[i3]     = Math.random();
      randomOffsets[i3 + 1] = Math.random();
      randomOffsets[i3 + 2] = Math.random();

      // 0 = neon pink, 1 = neon yellow
      colorMix[i] = Math.random();

      // Varying sizes for organic feel
      sizes[i] = 0.5 + Math.random() * 0.8;
    }

    geo.setAttribute("position",       new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("targetPosition", new THREE.BufferAttribute(targetPos, 3));
    geo.setAttribute("randomOffset",   new THREE.BufferAttribute(randomOffsets, 3));
    geo.setAttribute("colorMix",       new THREE.BufferAttribute(colorMix, 1));
    geo.setAttribute("particleSize",   new THREE.BufferAttribute(sizes, 1));

    setGeometry(geo);

    return () => geo.dispose();
  }, [particleCount]);

  // Shader uniforms — useRef because these are intentionally mutated in useFrame
  const uniformsRef = useRef({
    uProgress:     { value: 0 },
    uTime:         { value: 0 },
    uMousePos:     { value: new THREE.Vector3(9999, 9999, 0) },
    uMouseRadius:  { value: MOUSE_RADIUS },
    uMouseStrength:{ value: MOUSE_STRENGTH },
    uColorA:       { value: NEON_PINK.clone() },
    uColorB:       { value: NEON_YELLOW.clone() },
  });
  const uniforms = uniformsRef.current;

  // Mouse tracking — project NDC mouse to z=0 plane
  useEffect(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      ndc.x =  (clientX / size.width)  * 2 - 1;
      ndc.y = -(clientY / size.height) * 2 + 1;

      raycaster.setFromCamera(ndc, camera);

      const target = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, target);
      if (target) {
        mousePosRef.current.copy(target);
        uniforms.uMousePos.value.copy(target);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
    };
  }, [camera, size, uniforms]);

  useFrame((_, delta) => {
    if (!materialRef.current) return;

    elapsedRef.current += delta;

    const t = elapsedRef.current / FORMATION_DURATION;
    uniforms.uProgress.value = Math.min(t, 1);
    uniforms.uTime.value = elapsedRef.current;

    // Fire callback once
    if (!formedRef.current && uniforms.uProgress.value >= 1) {
      formedRef.current = true;
      onFormed?.();
    }
  });

  if (!geometry) return null;

  return (
    <points ref={meshRef}>
      <primitive object={geometry} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShaderFixed}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
