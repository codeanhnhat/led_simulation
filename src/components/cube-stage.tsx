import { memo, useEffect, useRef } from "react";
import { CubeEngine, LEDS, countLayers, supplyMa } from "@/lib/cube/engine";
import { useCube } from "@/lib/cube/store";

const GAP = 0.46;

export const CubeStage = memo(function CubeStage() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = host.current;
    if (!stage) return;
    let dead = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (dead || !stage.isConnected) return;

      useCube.getState().hydrate();
      const boot = useCube.getState();
      const engine = new CubeEngine(boot.effect);
      let nonce = boot.nonce;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0c0e11);
      scene.fog = new THREE.Fog(0x0c0e11, 12, 22);

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      stage.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.4));
      const key = new THREE.DirectionalLight(0xfff1e4, 1.25);
      key.position.set(4.5, 7, 3);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xc5d4e0, 0.45);
      rim.position.set(-5, 2.5, -4);
      scene.add(rim);

      const metal = new THREE.MeshStandardMaterial({
        color: 0x3c4550,
        metalness: 0.72,
        roughness: 0.32,
      });
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x12161b,
        metalness: 0.4,
        roughness: 0.62,
      });
      const padMat = new THREE.MeshStandardMaterial({ color: 0x1a211c, metalness: 0.25, roughness: 0.7 });

      const E = 1.82;
      const y0 = -1.64;
      const y1 = 1.7;
      const corners: Array<[number, number]> = [
        [-E, -E],
        [E, -E],
        [E, E],
        [-E, E],
      ];
      const rodGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 8);
      function rod(x1: number, yA: number, z1: number, x2: number, yB: number, z2: number) {
        const dir = new THREE.Vector3(x2 - x1, yB - yA, z2 - z1);
        const len = dir.length();
        const mesh = new THREE.Mesh(rodGeo, metal);
        mesh.scale.set(1, len, 1);
        mesh.position.set((x1 + x2) / 2, (yA + yB) / 2, (z1 + z2) / 2);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        scene.add(mesh);
      }
      for (const [x, z] of corners) rod(x, y0, z, x, y1, z);
      for (let i = 0; i < 4; i++) {
        const a = corners[i];
        const b = corners[(i + 1) % 4];
        rod(a[0], y0, a[1], b[0], y0, b[1]);
        rod(a[0], y1, a[1], b[0], y1, b[1]);
      }

      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.16, 48), deckMat);
      base.position.y = y0 - 0.16;
      scene.add(base);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.05, 3.35), padMat);
      pad.position.y = y0 - 0.04;
      scene.add(pad);

      const bodyGeo = new THREE.SphereGeometry(0.092, 14, 10);
      const haloGeo = new THREE.SphereGeometry(0.2, 10, 8);
      const bodyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const body = new THREE.InstancedMesh(bodyGeo, bodyMat, 512);
      const halo = new THREE.InstancedMesh(haloGeo, haloMat, 512);
      body.frustumCulled = false;
      halo.frustumCulled = false;
      const dummy = new THREE.Object3D();
      let n = 0;
      for (let z = 0; z < 8; z++) {
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            dummy.position.set((x - 3.5) * GAP, (z - 3.5) * GAP, (y - 3.5) * GAP);
            dummy.updateMatrix();
            body.setMatrixAt(n, dummy.matrix);
            halo.setMatrixAt(n, dummy.matrix);
            n++;
          }
        }
      }
      body.instanceMatrix.needsUpdate = true;
      halo.instanceMatrix.needsUpdate = true;
      scene.add(halo);
      scene.add(body);

      const lit = new THREE.Color();
      const dim = new THREE.Color();
      const glow = new THREE.Color();
      const black = new THREE.Color(0x000000);
      let colorKey = "";

      function paint(force: boolean) {
        const st = useCube.getState();
        const led = LEDS.find((item) => item.id === st.led) ?? LEDS[1];
        const key = `${led.id}:${st.brightness}:${st.split}:${st.off}`;
        if (!force && key === colorKey) return;
        colorKey = key;
        const punch = (0.4 + 0.6 * (st.brightness / 4)) * (st.split ? 0.8 : 1);
        lit.set(led.color).multiplyScalar(punch);
        dim.set(led.color).multiplyScalar(0.075);
        glow.set(led.glow).multiplyScalar(0.5 * punch);
        const frame = engine.frame;
        let i = 0;
        for (let z = 0; z < 8; z++) {
          for (let y = 0; y < 8; y++) {
            const bits = frame[(z << 3) + y];
            for (let x = 0; x < 8; x++) {
              const on = ((bits >> x) & 1) === 1 && !st.off;
              body.setColorAt(i, on ? lit : dim);
              halo.setColorAt(i, on ? glow : black);
              i++;
            }
          }
        }
        if (body.instanceColor) body.instanceColor.needsUpdate = true;
        if (halo.instanceColor) halo.instanceColor.needsUpdate = true;
      }

      let az = 0.62;
      let pol = 1.0;
      let dist = 8.15;
      const pointers = new Map<number, { x: number; y: number }>();
      let lastPinch = 0;
      let idle = 0;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function applyCam() {
        const sp = Math.sin(pol);
        camera.position.set(sp * Math.sin(az) * dist, Math.cos(pol) * dist - 0.15, sp * Math.cos(az) * dist);
        camera.lookAt(0, -0.12, 0);
      }
      applyCam();

      function resize() {
        const w = stage.clientWidth || 1;
        const h = stage.clientHeight || 1;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(stage);

      function onDown(e: PointerEvent) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        stage.setPointerCapture(e.pointerId);
        idle = 0;
      }
      function onMove(e: PointerEvent) {
        const prev = pointers.get(e.pointerId);
        if (!prev) return;
        if (pointers.size === 1) {
          az -= (e.clientX - prev.x) * 0.008;
          pol = Math.min(1.32, Math.max(0.38, pol + (e.clientY - prev.y) * 0.006));
          prev.x = e.clientX;
          prev.y = e.clientY;
          applyCam();
        } else if (pointers.size >= 2) {
          prev.x = e.clientX;
          prev.y = e.clientY;
          const pts = [...pointers.values()];
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinch > 0) {
            dist = Math.min(12, Math.max(5.4, dist - (d - lastPinch) * 0.012));
            applyCam();
          }
          lastPinch = d;
        }
      }
      function onUp(e: PointerEvent) {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) lastPinch = 0;
        idle = 0;
      }
      function onWheel(e: WheelEvent) {
        e.preventDefault();
        dist = Math.min(12, Math.max(5.4, dist + e.deltaY * 0.006));
        applyCam();
      }
      stage.addEventListener("pointerdown", onDown);
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerup", onUp);
      stage.addEventListener("pointercancel", onUp);
      stage.addEventListener("wheel", onWheel, { passive: false });

      paint(true);
      publishMeter();

      let last = performance.now();
      let hud = 0;
      let raf = 0;
      function publishMeter() {
        const st = useCube.getState();
        const led = LEDS.find((item) => item.id === st.led) ?? LEDS[1];
        const counts = countLayers(engine.frame);
        const supply = supplyMa(counts.total, counts.max, st.brightness, led.vf, st.split);
        useCube.getState().setMeter(counts.total, Math.round(supply.avg), Math.round(supply.peak));
      }
      function frame(now: number) {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const st = useCube.getState();
        if (st.nonce !== nonce) {
          engine.setEffect(st.effect);
          nonce = st.nonce;
          colorKey = "";
        }
        engine.off = st.off;
        engine.auto = st.auto;
        engine.brightness = st.brightness;
        engine.speed = st.speed;
        const changed = engine.tick(dt * 1000);
        if (engine.effect !== useCube.getState().effect) {
          useCube.getState().syncEffect(engine.effect);
          colorKey = "";
        }
        if (changed) colorKey = "";
        paint(false);
        if (pointers.size === 0 && !reduce) {
          idle += dt;
          if (idle > 1.4) {
            az += dt * 0.18;
            applyCam();
          }
        }
        if (now - hud > 250) {
          hud = now;
          publishMeter();
        }
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        stage.removeEventListener("pointerdown", onDown);
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerup", onUp);
        stage.removeEventListener("pointercancel", onUp);
        stage.removeEventListener("wheel", onWheel);
        bodyGeo.dispose();
        haloGeo.dispose();
        rodGeo.dispose();
        bodyMat.dispose();
        haloMat.dispose();
        metal.dispose();
        deckMat.dispose();
        padMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === stage) stage.removeChild(renderer.domElement);
      };
    })();

    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  return <div ref={host} className="absolute inset-0" />;
});
