'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function EnergyCore3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 640;
    if (reduced || isMobile) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 260;
    const height = container.clientHeight || 260;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5;

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const pointLight = new THREE.PointLight(0x9f1239, 3.5, 20);
    pointLight.position.set(3, 3, 4);
    scene.add(pointLight);
    const rimLight = new THREE.PointLight(0xbe123c, 2.5, 20);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Inner glowing energy core
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      emissive: 0x800020,
      emissiveIntensity: 0.7,
      wireframe: true,
      roughness: 0.2,
      metalness: 0.8,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Metallic outer gyroscopic rings
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.045, 16, 80), ringMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.03, 16, 80), ringMat);
    ring2.rotation.x = Math.PI / 3;
    ring2.rotation.y = Math.PI / 4;
    group.add(ring1, ring2);

    // Floating particles
    const partGeo = new THREE.BufferGeometry();
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 4.5;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({ color: 0x9f1239, size: 0.045 });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let frameId: number;
    const animate = () => {
      coreMesh.rotation.y += 0.008;
      coreMesh.rotation.x += 0.004;
      ring1.rotation.z += 0.006;
      ring1.rotation.x += 0.003;
      ring2.rotation.y -= 0.005;
      particles.rotation.y += 0.0015;

      group.rotation.y += (mouseX - group.rotation.y) * 0.05;
      group.rotation.x += (mouseY - group.rotation.x) * 0.05;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-rose-500/30 bg-gradient-to-br from-rose-500/15 to-transparent">
        <div className="h-24 w-24 rounded-full border border-rose-500/50 bg-rose-500/10 blur-[1px]" />
      </div>
    );
  }

  return <div ref={mountRef} className="h-56 w-56 sm:h-64 sm:w-64" />;
}
