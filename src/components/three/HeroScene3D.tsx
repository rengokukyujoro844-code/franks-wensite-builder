import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  afterDraw,
  createParticleSpriteTexture,
  detectWebGLCapabilities,
  disposeObject3D,
} from '../../utils/webgl';

interface HeroScene3DProps {
  reducedMotion: boolean;
}

const _targetCameraPos = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function createBeveledBladeGeometry(width: number, height: number, depth: number): THREE.ExtrudeGeometry {
  const w = width / 2;
  const h = height / 2;
  const r = 0.04;
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    steps: 1,
  });
  geo.center();
  return geo;
}

export default function HeroScene3D({ reducedMotion }: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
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
    const { isSoftwareGl, isLowPower } = caps;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x050507, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 65);
    camera.position.set(0, 0.12, 8.6);

    // Three-point + interactive cursor studio lighting rig
    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x050507, 0.78));

    const keyLight = new THREE.DirectionalLight(0xfff6ed, 2.4);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const moltenRimLight = new THREE.PointLight(0xff5a1f, 30, 22, 1.5);
    moltenRimLight.position.set(-4.2, 2.4, 3.8);
    scene.add(moltenRimLight);

    const cursorSpotLight = new THREE.PointLight(0xff8e42, 22, 18, 1.5);
    cursorSpotLight.position.set(2.2, 0.8, 4.5);
    scene.add(cursorSpotLight);

    const coolBackRim = new THREE.DirectionalLight(0xc9d4e8, 1.35);
    coolBackRim.position.set(-3, -2, -5);
    scene.add(coolBackRim);

    // Architectural 3D Perspective Floor Plane receding into fog
    const floorGrid = new THREE.GridHelper(34, 36, 0xff5a1f, 0x1b1d26);
    floorGrid.position.set(0, -3.15, -1.5);
    const gridMats = Array.isArray(floorGrid.material) ? floorGrid.material : [floorGrid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.24;
    });
    scene.add(floorGrid);

    const sculptureGroup = new THREE.Group();
    const isWide = width >= 1024;
    sculptureGroup.position.set(isWide ? 2.15 : 0, isWide ? 0.05 : 0.35, 0);
    sculptureGroup.scale.setScalar(0.76);
    scene.add(sculptureGroup);

    // 1. Primary Parametric Torus-Knot Sculpture in Liquid-Obsidian Clearcoat
    const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.25, isLowPower ? 140 : 220, 32, 2, 3);
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x101116,
      metalness: 0.94,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
    });
    const knotMesh = new THREE.Mesh(knotGeo, obsidianMat);
    sculptureGroup.add(knotMesh);

    // 2. Single-pass Molten Fresnel Edge Rim Shell on the Torus-Knot
    const rimMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorRim: { value: new THREE.Color(0xff5a1f) },
        uColorEdge: { value: new THREE.Color(0xffa45b) },
      },
      vertexShader: `
        varying vec3 vNormalDir;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalDir = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorRim;
        uniform vec3 uColorEdge;
        varying vec3 vNormalDir;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 2.9);
          float pulse = 0.5 + 0.5 * sin(uTime * 0.75 + vNormalDir.x * 2.0);
          vec3 col = mix(uColorRim, uColorEdge, pulse);
          gl_FragColor = vec4(col, rim * 0.9);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rimMesh = new THREE.Mesh(knotGeo, rimMat);
    rimMesh.scale.setScalar(1.014);
    sculptureGroup.add(rimMesh);

    // 3. Suspended Inner Solar Core + Counter-Rotating Wireframe Cage
    const innerCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xff5a1f,
      emissive: 0x6b1e05,
      emissiveIntensity: 0.9,
      metalness: 0.75,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), innerCoreMat);
    sculptureGroup.add(innerCore);

    const innerCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.62, 0)),
      new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.45 })
    );
    sculptureGroup.add(innerCage);

    // 4. Machined Titanium & Anodized Copper Precision Gimbals
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xa1a7b3,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.65,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xff5a1f,
      metalness: 0.88,
      roughness: 0.2,
      envMapIntensity: 1.55,
    });

    const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.02, 12, 110), titaniumMat);
    outerGimbal.rotation.set(Math.PI / 2.9, 0.22, 0);
    sculptureGroup.add(outerGimbal);

    const midGimbal = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.028, 14, 96), titaniumMat);
    midGimbal.rotation.set(-Math.PI / 3.4, Math.PI / 5, 0.15);
    sculptureGroup.add(midGimbal);

    const copperRing = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.016, 10, 96), copperMat);
    copperRing.rotation.set(Math.PI / 2.2, -0.45, 0);
    sculptureGroup.add(copperRing);

    const wideTiltRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.76, 0.01, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.35 })
    );
    wideTiltRing.rotation.set(0.45, -0.5, 0.2);
    sculptureGroup.add(wideTiltRing);

    // 5. Precision Chronograph Calibration Tick Marks around Outer Ring
    const tickCount = 60;
    const tickGeo = new THREE.BoxGeometry(0.012, 0.08, 0.012);
    const tickMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      metalness: 0.9,
      roughness: 0.2,
    });
    const tickRing = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    tickRing.frustumCulled = false;
    const tickRadius = 2.55;
    for (let i = 0; i < tickCount; i++) {
      const theta = (i / tickCount) * Math.PI * 2;
      _dummyObj.position.set(Math.cos(theta) * tickRadius, Math.sin(theta) * tickRadius, 0);
      _dummyObj.rotation.set(0, 0, theta + Math.PI / 2);
      _dummyObj.scale.set(1, i % 5 === 0 ? 1.85 : 0.85, 1);
      _dummyObj.updateMatrix();
      tickRing.setMatrixAt(i, _dummyObj.matrix);
    }
    tickRing.instanceMatrix.needsUpdate = true;
    tickRing.computeBoundingSphere();
    tickRing.rotation.set(Math.PI / 2.9, 0.22, 0);
    sculptureGroup.add(tickRing);

    // 6. Multi-Depth Smoked Architectural Glass & Brushed Obsidian Blades (foreground/background parallax)
    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e2028,
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      envMapIntensity: 1.8,
    });

    const bladeConfigs = [
      { pos: [-2.45, 1.35, 1.25], rot: [0.35, 0.55, 0.18], size: [0.68, 0.42, 0.035] },
      { pos: [2.45, -1.15, 1.15], rot: [-0.28, -0.45, 0.24], size: [0.62, 0.38, 0.035] },
      { pos: [-1.85, -1.45, -1.1], rot: [0.42, -0.32, -0.22], size: [0.54, 0.54, 0.03] },
      { pos: [1.95, 1.55, -1.2], rot: [-0.32, 0.44, 0.16], size: [0.52, 0.34, 0.03] },
      { pos: [0.25, 2.35, 0.55], rot: [0.55, 0.12, -0.28], size: [0.48, 0.28, 0.03] },
    ];

    const blades: { mesh: THREE.Mesh; baseY: number; baseZ: number; phase: number; speed: number }[] = [];
    bladeConfigs.forEach((cfg, idx) => {
      const geo = createBeveledBladeGeometry(cfg.size[0], cfg.size[1], cfg.size[2]);
      const blade = new THREE.Mesh(geo, smokedGlassMat);
      blade.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      blade.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      blade.renderOrder = 3;
      sculptureGroup.add(blade);
      blades.push({
        mesh: blade,
        baseY: cfg.pos[1],
        baseZ: cfg.pos[2],
        phase: idx * 1.15,
        speed: 0.65 + idx * 0.11,
      });
    });

    // 7. 3D Depth Horizon Particles across wide Z-volume
    const particleCount = isLowPower ? 75 : 150;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const ivoryCol = new THREE.Color(0xf4f1ea);
    const orangeCol = new THREE.Color(0xff5a1f);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 11 - 1.5;
      const c = i % 3 === 0 ? orangeCol : ivoryCol;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const spriteTex = createParticleSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.095,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let isInView = true;
    let isTabVisible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      if (!isInView) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      scrollRef.current = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const wide = w >= 1024;
      sculptureGroup.position.x = wide ? 2.15 : 0;
      sculptureGroup.position.y = wide ? 0.05 : 0.35;
    };

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      scheduleNextFrame();
    };

    const scheduleNextFrame = () => {
      if (disposed || contextLost || !isInView || !isTabVisible) return;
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
      if (disposed || contextLost || !isInView || !isTabVisible) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      rimMat.uniforms.uTime.value = elapsed;

      knotMesh.rotation.y += delta * 0.25;
      knotMesh.rotation.x += delta * 0.11;
      rimMesh.rotation.copy(knotMesh.rotation);

      innerCore.rotation.y -= delta * 0.45;
      innerCore.rotation.x += delta * 0.22;
      innerCage.rotation.y += delta * 0.32;
      innerCage.rotation.z -= delta * 0.18;

      outerGimbal.rotation.z += delta * 0.15;
      tickRing.rotation.z += delta * 0.15;
      midGimbal.rotation.x -= delta * 0.2;
      copperRing.rotation.y += delta * 0.3;
      wideTiltRing.rotation.z -= delta * 0.09;

      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        b.mesh.position.y = b.baseY + Math.sin(elapsed * b.speed + b.phase) * 0.14;
        b.mesh.position.z = b.baseZ + Math.cos(elapsed * b.speed * 0.7 + b.phase) * 0.12;
        b.mesh.rotation.y += delta * 0.12 * (i % 2 === 0 ? 1 : -1);
      }

      particles.rotation.y = elapsed * 0.02;

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const scrollFactor = scrollRef.current;

      // Dynamic interactive light follows pointer in 3D space
      cursorSpotLight.position.x = THREE.MathUtils.damp(cursorSpotLight.position.x, 2.0 + px * 3.2, 5, delta);
      cursorSpotLight.position.y = THREE.MathUtils.damp(cursorSpotLight.position.y, py * 2.6, 5, delta);

      const desiredScale = window.innerWidth >= 1024 ? 1.08 : 0.9;
      const nextScale = THREE.MathUtils.damp(sculptureGroup.scale.x, desiredScale, 4, delta);
      sculptureGroup.scale.setScalar(nextScale);

      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        px * 0.44 + scrollFactor * 0.35,
        4.2,
        delta
      );
      sculptureGroup.rotation.x = THREE.MathUtils.damp(
        sculptureGroup.rotation.x,
        -py * 0.26 + scrollFactor * 0.18,
        4.2,
        delta
      );

      _targetCameraPos.set(
        px * 0.5,
        0.12 + py * 0.3 - scrollFactor * 0.8,
        8.6 - scrollFactor * 1.15
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCameraPos.x, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCameraPos.y, 4, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCameraPos.z, 4, delta);

      _lookAtTarget.set(px * 0.14, py * 0.1, 0);
      camera.lookAt(_lookAtTarget);

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible !== isInView) {
          isInView = visible;
          if (isInView && isTabVisible) {
            clock.getDelta();
            tick();
          }
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible && isInView) {
        clock.getDelta();
        tick();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      spriteTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden bg-[#050507] pointer-events-none"
      >
        <div
          className="absolute right-[-6%] top-[12%] h-[560px] w-[560px] rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle at 45% 45%, rgba(255,90,31,0.28), rgba(5,5,7,0) 68%)',
          }}
        />
        <svg
          viewBox="0 0 600 600"
          className="absolute right-[4%] top-1/2 -translate-y-1/2 w-[380px] h-[380px] md:w-[540px] md:h-[540px] opacity-70"
        >
          <circle cx="300" cy="300" r="210" fill="none" stroke="rgba(244,241,234,0.22)" strokeWidth="1" />
          <ellipse
            cx="300"
            cy="300"
            rx="230"
            ry="92"
            transform="rotate(-24 300 300)"
            fill="none"
            stroke="#FF5A1F"
            strokeWidth="1.25"
            opacity="0.7"
          />
          <ellipse
            cx="300"
            cy="300"
            rx="190"
            ry="76"
            transform="rotate(32 300 300)"
            fill="none"
            stroke="rgba(244,241,234,0.35)"
            strokeWidth="1"
          />
        </svg>
      </div>
    );
  }

  return <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}
