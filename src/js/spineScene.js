import * as THREE from 'three';

/**
 * Dynamic, Fluid Articulated 3D Anatomical Spine (WebGL / Three.js)
 * Features per-vertebra biomechanical wave articulation, branching nerve roots,
 * travelling luminous neural impulses, orbital alignment halos, pointer spring
 * flexion, scroll-linked rotation, and click-to-ripple energy waves.
 */
export function initSpineScene(canvas) {
  if (!canvas) return { setPaused() {} };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setPaused() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.05, 11.4);

  // Warm editorial studio lighting
  const ambient = new THREE.AmbientLight(0xfff5e8, 0.92);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.9);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff9c5a, 1.35);
  rimLight.position.set(-6, -1, -4);
  scene.add(rimLight);

  // Moving warm neural point light that travels up and down the spine
  const pulseLight = new THREE.PointLight(0xff8a1f, 2.2, 8);
  pulseLight.position.set(0, 0, 1.2);
  scene.add(pulseLight);

  const crimsonRim = new THREE.PointLight(0xc8102e, 0.9, 14);
  crimsonRim.position.set(3, -3.5, 3);
  scene.add(crimsonRim);

  // Root group
  const spineGroup = new THREE.Group();
  scene.add(spineGroup);

  // Tactile materials
  const boneMat = new THREE.MeshPhysicalMaterial({
    color: 0xebe1d2,
    roughness: 0.36,
    metalness: 0.05,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
  });

  const discMat = new THREE.MeshPhysicalMaterial({
    color: 0xa35641,
    roughness: 0.46,
    metalness: 0.08,
    emissive: 0x5c1a0e,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.92,
  });

  const lumbarDiscMat = new THREE.MeshPhysicalMaterial({
    color: 0xb8412f,
    roughness: 0.42,
    metalness: 0.08,
    emissive: 0xff8a1f,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.96,
  });

  // Sculptural alabaster hand material (Meraia-inspired tactile ceramic/marble finish)
  const handMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1e8db,
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.38,
  });

  const nerveMat = new THREE.MeshBasicMaterial({
    color: 0xff8a1f,
    transparent: true,
    opacity: 0.9,
  });

  const nerveRootMat = new THREE.MeshBasicMaterial({
    color: 0xffb469,
    transparent: true,
    opacity: 0.55,
  });

  const segments = 17;
  const vertebrae = [];
  const discs = [];
  const nerveRoots = [];

  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1); // 0 = lower lumbar, 1 = upper thoracic/cervical
    const baseY = (t - 0.5) * 6.9;
    const baseZ = Math.sin(t * Math.PI * 1.9 - 0.35) * 0.6;
    const baseX = Math.sin(t * Math.PI) * 0.08;
    const scale = 1.08 - t * 0.34;
    const baseRotX = Math.cos(t * Math.PI * 1.9 - 0.35) * 0.16;

    const vertebra = new THREE.Group();
    vertebra.position.set(baseX, baseY, baseZ);
    vertebra.rotation.x = baseRotX;

    // Vertebral body
    const bodyGeo = new THREE.CylinderGeometry(0.46 * scale, 0.5 * scale, 0.26 * scale, 24);
    const bodyMesh = new THREE.Mesh(bodyGeo, boneMat);
    bodyMesh.scale.set(1.12, 1, 0.88);
    vertebra.add(bodyMesh);

    // Posterior neural arch
    const archGeo = new THREE.TorusGeometry(0.28 * scale, 0.075 * scale, 10, 20, Math.PI * 1.25);
    const archMesh = new THREE.Mesh(archGeo, boneMat);
    archMesh.rotation.x = Math.PI / 2;
    archMesh.rotation.z = -Math.PI * 0.12;
    archMesh.position.set(0, 0, -0.34 * scale);
    vertebra.add(archMesh);

    // Spinous process
    const spinousGeo = new THREE.ConeGeometry(0.095 * scale, 0.44 * scale, 10);
    const spinousMesh = new THREE.Mesh(spinousGeo, boneMat);
    spinousMesh.rotation.x = -Math.PI * 0.58;
    spinousMesh.position.set(0, -0.04 * scale, -0.68 * scale);
    vertebra.add(spinousMesh);

    // Transverse processes
    const transGeo = new THREE.CapsuleGeometry(0.065 * scale, 0.32 * scale, 6, 10);
    const leftTrans = new THREE.Mesh(transGeo, boneMat);
    leftTrans.rotation.z = Math.PI / 2;
    leftTrans.rotation.y = 0.25;
    leftTrans.position.set(-0.46 * scale, 0.02 * scale, -0.22 * scale);
    vertebra.add(leftTrans);

    const rightTrans = leftTrans.clone();
    rightTrans.rotation.y = -0.25;
    rightTrans.position.x = 0.46 * scale;
    vertebra.add(rightTrans);

    // Delicate bilateral glowing nerve roots emerging from intervertebral foramina
    if (i > 0 && i < segments - 1) {
      const rootCurveL = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.12 * scale, 0, -0.28 * scale),
        new THREE.Vector3(-0.55 * scale, -0.14 * scale, -0.18 * scale),
        new THREE.Vector3(-0.92 * scale, -0.34 * scale, 0.02 * scale),
      ]);
      const rootL = new THREE.Mesh(new THREE.TubeGeometry(rootCurveL, 12, 0.015 * scale, 6, false), nerveRootMat);
      vertebra.add(rootL);

      const rootCurveR = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12 * scale, 0, -0.28 * scale),
        new THREE.Vector3(0.55 * scale, -0.14 * scale, -0.18 * scale),
        new THREE.Vector3(0.92 * scale, -0.34 * scale, 0.02 * scale),
      ]);
      const rootR = new THREE.Mesh(new THREE.TubeGeometry(rootCurveR, 12, 0.015 * scale, 6, false), nerveRootMat);
      vertebra.add(rootR);
      nerveRoots.push(rootL, rootR);
    }

    spineGroup.add(vertebra);
    vertebrae.push({ mesh: vertebra, t, baseX, baseY, baseZ, baseRotX, scale });

    // Intervertebral disc
    if (i < segments - 1) {
      const isLumbarTarget = i >= 1 && i <= 4;
      const discGeo = new THREE.CylinderGeometry(0.44 * scale, 0.44 * scale, 0.095 * scale, 24);
      const discMesh = new THREE.Mesh(discGeo, isLumbarTarget ? lumbarDiscMat : discMat);
      discMesh.scale.set(1.08, 1, 0.86);
      discMesh.position.set(baseX, baseY + 0.21, baseZ);
      discMesh.rotation.x = baseRotX;
      spineGroup.add(discMesh);
      discs.push({ mesh: discMesh, t, baseX, baseY: baseY + 0.21, baseZ, baseRotX, scale, isLumbarTarget });
    }
  }

  // Dynamic Neural Cord (regenerated cleanly as vertebrae articulate)
  let nerveMesh = null;
  const cordPoints = vertebrae.map((v) => new THREE.Vector3(v.baseX, v.baseY, v.baseZ - 0.32 * v.scale));
  const initialCurve = new THREE.CatmullRomCurve3(cordPoints);
  nerveMesh = new THREE.Mesh(new THREE.TubeGeometry(initialCurve, 64, 0.038, 8, false), nerveMat);
  spineGroup.add(nerveMesh);

  // Travelling luminous neural impulse orbs along the spinal canal
  const pulseOrbs = [];
  const orbGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const orbColors = [0xffb469, 0xc8102e, 0xff8a1f];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: orbColors[i],
      transparent: true,
      opacity: 0.95,
    });
    const orb = new THREE.Mesh(orbGeo, mat);
    spineGroup.add(orb);
    pulseOrbs.push({ mesh: orb, offset: i / 3, speed: 0.24 + i * 0.04 });
  }

  // Option C: "From Hospital to Home" — Minimalist Architectural Home Portal Framing the 3D Spine
  const portalGroup = new THREE.Group();
  spineGroup.add(portalGroup);

  const portalGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd99b66,
    emissive: 0xff8a1f,
    emissiveIntensity: 0.28,
    roughness: 0.25,
    metalness: 0.72,
    transparent: true,
    opacity: 0.92,
  });

  const portalInnerMat = new THREE.MeshBasicMaterial({
    color: 0xffb469,
    transparent: true,
    opacity: 0.48,
  });

  // Outer architectural home silhouette (pitched roof + vertical sanctuary frame)
  const wOuter = 2.05;
  const hBase = -3.15;
  const hEave = 1.85;
  const hPeak = 3.25;
  const outerPts = [
    new THREE.Vector3(-wOuter, hBase, -0.35),
    new THREE.Vector3(-wOuter, hEave, -0.35),
    new THREE.Vector3(0, hPeak, -0.35),
    new THREE.Vector3(wOuter, hEave, -0.35),
    new THREE.Vector3(wOuter, hBase, -0.35),
    new THREE.Vector3(-wOuter, hBase, -0.35),
  ];

  // Build crisp straight architectural struts along the outer home frame
  for (let i = 0; i < outerPts.length - 1; i++) {
    const a = outerPts[i];
    const b = outerPts[i + 1];
    const len = a.distanceTo(b);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 10), portalGoldMat);
    strut.position.copy(mid);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    portalGroup.add(strut);
  }

  // Inner delicate golden hairline echo frame
  const wInner = 1.72;
  const innerPts = [
    new THREE.Vector3(-wInner, hBase + 0.25, -0.5),
    new THREE.Vector3(-wInner, hEave - 0.12, -0.5),
    new THREE.Vector3(0, hPeak - 0.34, -0.5),
    new THREE.Vector3(wInner, hEave - 0.12, -0.5),
    new THREE.Vector3(wInner, hBase + 0.25, -0.5),
  ];
  for (let i = 0; i < innerPts.length - 1; i++) {
    const a = innerPts[i];
    const b = innerPts[i + 1];
    const len = a.distanceTo(b);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 8), portalInnerMat);
    strut.position.copy(mid);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    portalGroup.add(strut);
  }

  // Luminous golden sanctuary threshold disc at the base of the home portal
  const baseGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffb469,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const baseRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 64), baseGlowMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.set(0, hBase + 0.04, 0);
  portalGroup.add(baseRing);

  // Corner luminous accent nodes at eaves & roof peak
  const nodeGeo = new THREE.SphereGeometry(0.055, 14, 14);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0xfff3e0 });
  [outerPts[1], outerPts[2], outerPts[3]].forEach((pt) => {
    const n = new THREE.Mesh(nodeGeo, nodeMat);
    n.position.copy(pt);
    portalGroup.add(n);
  });

  // Fluid orbital alignment halos around lumbar & thoracic zones
  const haloRings = [];
  const haloConfigs = [
    { y: -1.8, radius: 1.35, color: 0xc8102e, opacity: 0.24, tiltX: 1.25, speed: 0.45 },
    { y: 0.2, radius: 1.55, color: 0xa35641, opacity: 0.22, tiltX: 1.42, speed: -0.35 },
    { y: 1.9, radius: 1.15, color: 0xff8a1f, opacity: 0.26, tiltX: 1.18, speed: 0.55 },
  ];
  haloConfigs.forEach((cfg) => {
    const geo = new THREE.TorusGeometry(cfg.radius, 0.011, 8, 72);
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.y = cfg.y;
    ring.rotation.x = cfg.tiltX;
    spineGroup.add(ring);
    haloRings.push({ mesh: ring, ...cfg });
  });

  // Upward-drifting kinetic micro-particles
  const pCount = 72;
  const pPos = new Float32Array(pCount * 3);
  const pSpeeds = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 0.8 + Math.random() * 1.65;
    pPos[i * 3] = Math.cos(angle) * rad;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 7.6;
    pPos[i * 3 + 2] = Math.sin(angle) * rad;
    pSpeeds[i] = 0.18 + Math.random() * 0.35;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xc8102e,
    size: 0.052,
    transparent: true,
    opacity: 0.46,
  });
  const particles = new THREE.Points(pGeo, pMat);
  spineGroup.add(particles);

  // Responsive placement — full spine + Home Portal cleanly framed above SCROLL pill
  let basePosY = 0.05;
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 680 ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    if (width >= 1080) {
      basePosY = 0.02;
      spineGroup.position.set(2.55, basePosY, 0);
      spineGroup.scale.setScalar(0.84);
    } else if (width >= 681) {
      basePosY = 0.04;
      spineGroup.position.set(1.85, basePosY, -0.5);
      spineGroup.scale.setScalar(0.76);
    } else {
      basePosY = 0.95;
      spineGroup.position.set(0.88, basePosY, -1.2);
      spineGroup.scale.setScalar(0.6);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(resize, 120), { passive: true });

  // Pointer & touch spring physics + Option C "Home Portal" opening choreography
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let rippleStrength = 0;
  let ripplePhase = 0;
  let portalProgress = 0; // 0 = portal emerging, 1 = sanctuary open & luminous
  let portalRunning = true;

  function triggerPortalOpening() {
    portalProgress = 0;
    portalRunning = true;
    rippleStrength = 1.2;
    ripplePhase = 0;
  }

  function updatePointer(clientX, clientY) {
    pointer.tx = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    pointer.ty = (clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  }

  window.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  // Clicking or tapping on the hero triggers a graceful wave travelling up the spine
  const heroEl = canvas.closest('.hero');
  if (heroEl) {
    heroEl.addEventListener('pointerdown', () => {
      rippleStrength = 1.0;
      ripplePhase = 0;
    });
  }

  let userPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inViewport = true;
  let tabVisible = !document.hidden;
  let rafId = null;
  let elapsed = 0;
  let lastTime = performance.now();
  let cordRebuildCounter = 0;

  function isActive() {
    return !userPaused && inViewport && tabVisible;
  }

  function syncLoop() {
    if (isActive() && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    } else if (!isActive() && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Battery & thermal optimisation for iPhone/Android: pause WebGL when offscreen or tab hidden
  if ('IntersectionObserver' in window && heroEl) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.01 }
    );
    heroObserver.observe(heroEl);
  }

  document.addEventListener('visibilitychange', () => {
    tabVisible = !document.hidden;
    syncLoop();
  });

  function renderFrame(now) {
    const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;

    if (isActive()) {
      elapsed += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      if (rippleStrength > 0.005) {
        ripplePhase += dt * 4.2;
        rippleStrength *= Math.pow(0.22, dt);
      } else {
        rippleStrength = 0;
      }

      if (portalRunning) {
        portalProgress = Math.min(1, portalProgress + dt / 1.85);
        if (portalProgress >= 1) portalRunning = false;
      }
      const portalEase = 1 - Math.pow(1 - portalProgress, 4);
      const scrollFactor = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.6);

      // Animate the architectural Home Portal opening gracefully around the spine
      const portalScale = 0.72 + portalEase * 0.28 + scrollFactor * 0.14;
      portalGroup.scale.setScalar(portalScale);
      portalGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.08 - pointer.x * 0.08;
      portalGoldMat.opacity = portalEase * 0.92;
      portalGoldMat.emissiveIntensity = 0.22 + (1 - portalEase) * 0.65 + rippleStrength * 0.45;
      portalInnerMat.opacity = portalEase * (0.38 + Math.sin(elapsed * 1.8) * 0.12);
      baseRing.scale.setScalar(0.85 + portalEase * 0.2 + Math.sin(elapsed * 1.6) * 0.04);
      baseGlowMat.opacity = portalEase * (0.2 + rippleStrength * 0.22);

      lumbarDiscMat.emissiveIntensity = 0.24 + portalEase * 0.26 + rippleStrength * 0.55;

      // 1. Per-vertebra fluid biomechanical articulation
      for (let i = 0; i < vertebrae.length; i++) {
        const v = vertebrae[i];
        const wave = Math.sin(elapsed * 1.45 - v.t * 4.2);
        const sway = Math.cos(elapsed * 0.95 - v.t * 3.1);
        const ripple =
          rippleStrength > 0
            ? Math.exp(-Math.pow((v.t - ripplePhase * 0.35) * 4.5, 2)) * rippleStrength
            : 0;

        const dynX = v.baseX + sway * 0.13 + pointer.x * 0.22 * (v.t - 0.5) + ripple * 0.16;
        const dynZ = v.baseZ + wave * 0.11 - pointer.y * 0.16 * (v.t - 0.5) + ripple * 0.14;
        const dynY = v.baseY + Math.sin(elapsed * 1.1 + v.t * 2.2) * 0.035 + scrollFactor * (v.t - 0.5) * 0.45;

        v.mesh.position.set(dynX, dynY, dynZ);
        v.mesh.rotation.x = v.baseRotX + wave * 0.08 + pointer.y * 0.1;
        v.mesh.rotation.z = -sway * 0.07 - pointer.x * 0.12;
        v.mesh.rotation.y = Math.sin(elapsed * 0.75 + v.t * 2.4) * 0.15 + ripple * 0.42;

        cordPoints[i].set(dynX, dynY, dynZ - 0.32 * v.scale);

        if (i < discs.length) {
          const d = discs[i];
          d.mesh.position.set(dynX, dynY + 0.21, dynZ);
          d.mesh.rotation.x = v.mesh.rotation.x;
          d.mesh.rotation.z = v.mesh.rotation.z;
          d.mesh.rotation.y = v.mesh.rotation.y;
        }
      }

      // 2. Smoothly update spinal neural cord geometry every other frame for 60fps fluidity
      cordRebuildCounter++;
      const liveCurve = new THREE.CatmullRomCurve3(cordPoints);
      if (cordRebuildCounter % 2 === 0) {
        const nextGeo = new THREE.TubeGeometry(liveCurve, 56, 0.038, 7, false);
        nerveMesh.geometry.dispose();
        nerveMesh.geometry = nextGeo;
      }

      // 3. Animate luminous neural impulse orbs & traveling point light along the live spinal curve
      pulseOrbs.forEach((orb, idx) => {
        const u = (((elapsed * orb.speed + orb.offset) % 1) + 1) % 1;
        const pt = liveCurve.getPoint(Math.min(Math.max(u, 0), 0.9999));
        orb.mesh.position.copy(pt);
        const pulseScale = 0.85 + Math.sin(elapsed * 5 + idx * 2) * 0.35 + rippleStrength * 0.5;
        orb.mesh.scale.setScalar(pulseScale);
        if (idx === 0) {
          pulseLight.position.set(
            spineGroup.position.x + pt.x,
            spineGroup.position.y + pt.y,
            spineGroup.position.z + pt.z + 1.1
          );
        }
      });

      // Pulse nerve root emissive opacity gently
      nerveRootMat.opacity = 0.36 + 0.24 * Math.sin(elapsed * 2.2) + rippleStrength * 0.3;

      // 4. Orbital alignment halos
      haloRings.forEach((h, idx) => {
        h.mesh.rotation.z = elapsed * h.speed;
        h.mesh.rotation.y = Math.sin(elapsed * 0.5 + idx) * 0.35 + pointer.x * 0.2;
        h.mesh.position.y = h.y + Math.sin(elapsed * 0.9 + idx * 1.4) * 0.14;
      });

      // 5. Upward-drifting kinetic particles
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i++) {
        let py = posAttr.getY(i) + pSpeeds[i] * dt;
        if (py > 3.8) py = -3.8;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = elapsed * 0.14;

      // 6. Whole-column graceful orbital rotation & scroll-linked motion
      spineGroup.rotation.y = -0.35 + Math.sin(elapsed * 0.42) * 0.42 + pointer.x * 0.36 + scrollFactor * 1.1;
      spineGroup.rotation.x = pointer.y * 0.14 + Math.cos(elapsed * 0.5) * 0.05;
      spineGroup.position.y = basePosY + Math.sin(elapsed * 0.95) * 0.16;
    }

    renderer.render(scene, camera);

    if (isActive()) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  spineGroup.rotation.y = -0.35;
  renderer.render(scene, camera);
  syncLoop();

  return {
    setPaused(nextPaused) {
      userPaused = nextPaused;
      syncLoop();
    },
    playPortalOpening() {
      if (!userPaused) {
        triggerPortalOpening();
        syncLoop();
      }
    },
  };
}
