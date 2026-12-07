import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { afterDraw, detectWebGLCapabilities, disposeObject3D } from '../../utils/webgl';

interface AboutSculpture3DProps {
  reducedMotion: boolean;
}

export default function AboutSculpture3D({ reducedMotion }: AboutSculpture3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hoverRef = useRef({ x: 0, y: 0 });
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const caps = detectWebGLCapabilities();
    if (!caps.supported || reducedMotion) {
      setFallbackMode(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    setFallbackMode(false);
    const { isSoftwareGl } = caps;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
    camera.position.set(0, 0, 5.4);

    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x050507, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.3);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const copperLight = new THREE.PointLight(0xff5a1f, 20, 14, 1.6);
    copperLight.position.set(-3, 1.8, 3.2);
    scene.add(copperLight);

    const rimLight = new THREE.DirectionalLight(0xd1d5db, 1.2);
    rimLight.position.set(2, -3, -3);
    scene.add(rimLight);

    const totemGroup = new THREE.Group();
    scene.add(totemGroup);

    const monolithMat = new THREE.MeshPhysicalMaterial({
      color: 0x111218,
      metalness: 0.94,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.75,
    });
    const monolith = new THREE.Mesh(new THREE.OctahedronGeometry(1.12, 0), monolithMat);
    monolith.scale.set(0.82, 1.4, 0.82);
    totemGroup.add(monolith);

    const copperEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.25, 0)),
      new THREE.LineBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.78 })
    );
    copperEdge.scale.set(0.84, 1.42, 0.84);
    totemGroup.add(copperEdge);

    // Outer architectural wireframe dome
    const outerDome = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.12, 1)),
      new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.14 })
    );
    totemGroup.add(outerDome);

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xa1a7b3,
      metalness: 0.96,
      roughness: 0.16,
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.024, 12, 72), titaniumMat);
    ringA.rotation.set(Math.PI / 3, 0.3, 0);
    totemGroup.add(ringA);

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.86, 0.015, 10, 72),
      new THREE.MeshStandardMaterial({ color: 0xff5a1f, metalness: 0.86, roughness: 0.2 })
    );
    ringB.rotation.set(-Math.PI / 3.2, -0.4, 0);
    totemGroup.add(ringB);

    const ringC = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.014, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xf4f1ea, metalness: 0.92, roughness: 0.22 })
    );
    ringC.rotation.set(0.65, -0.35, 0.4);
    totemGroup.add(ringC);

    let isInView = false;
    let isTabVisible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      if (!isInView) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      hoverRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      hoverRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onResize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const scheduleNext = () => {
      if (disposed || !isInView || !isTabVisible) return;
      if (isSoftwareGl) {
        afterDraw(
          renderer,
          (id) => {
            timerId = id;
          },
          tick
        );
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !isInView || !isTabVisible) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      monolith.rotation.y += delta * 0.36;
      copperEdge.rotation.y -= delta * 0.22;
      outerDome.rotation.y += delta * 0.09;
      outerDome.rotation.x -= delta * 0.05;
      ringA.rotation.z += delta * 0.32;
      ringB.rotation.x -= delta * 0.26;
      ringC.rotation.y += delta * 0.34;
      totemGroup.position.y = Math.sin(elapsed * 1.2) * 0.06;

      totemGroup.rotation.y = THREE.MathUtils.damp(totemGroup.rotation.y, hoverRef.current.x * 0.48, 4, delta);
      totemGroup.rotation.x = THREE.MathUtils.damp(totemGroup.rotation.x, -hoverRef.current.y * 0.34, 4, delta);

      renderer.render(scene, camera);
      scheduleNext();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        if (visible !== isInView) {
          isInView = visible;
          if (isInView && isTabVisible) {
            clock.getDelta();
            tick();
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible && isInView) {
        clock.getDelta();
        tick();
      }
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    renderer.render(scene, camera);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      observer.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0B0C10]">
        <svg viewBox="0 0 240 240" className="h-56 w-56 opacity-80" aria-hidden="true">
          <ellipse cx="120" cy="120" rx="88" ry="34" transform="rotate(-25 120 120)" fill="none" stroke="#FF5A1F" strokeWidth="1.25" />
          <ellipse cx="120" cy="120" rx="88" ry="34" transform="rotate(30 120 120)" fill="none" stroke="rgba(244,241,234,0.35)" strokeWidth="1" />
          <polygon points="120,42 164,120 120,198 76,120" fill="#111218" stroke="#FF5A1F" strokeWidth="1.25" />
        </svg>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" aria-hidden="true" />;
}
