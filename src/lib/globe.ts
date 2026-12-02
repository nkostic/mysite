// The journey globe: a three.js scene, loaded on demand by JourneyGlobe.svelte.
import * as THREE from "three";
import type { Place, PlaceId } from "$lib/journey";

type Options = { reduced: boolean; accent: string; bands: string[]; coords: string };

/** Position on a unit sphere, using the same mapping as THREE.SphereGeometry UVs (equirectangular textures). */
function toVector(lat: number, lon: number, radius = 1) {
  const phi = ((lon + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * radius, Math.cos(theta) * radius, Math.sin(phi) * Math.sin(theta) * radius);
}

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

/** Black sphere wrapped in bands of type, with the continents laid over it in the accent colour. */
async function buildTexture({ accent, bands, coords }: Options) {
  const W = 4096, H = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#07090a";
  g.fillRect(0, 0, W, H);

  // Bands of big type between about 60°N and 60°S (beyond that they would stretch at the poles).
  g.textBaseline = "middle";
  const rows = 7, top = H * 0.17, bottom = H * 0.83, step = (bottom - top) / (rows - 1);
  for (let row = 0; row < rows; row++) {
    const y = top + row * step;
    const text = `${bands[row % bands.length]} · `;
    g.font = `800 ${Math.round(step * 0.78)}px Inter, "Helvetica Neue", Arial, sans-serif`;
    g.fillStyle = row % 2 ? "#f5f4ef" : "#e9e8e2";
    const width = g.measureText(text).width;
    for (let x = -((row * 0.37) % 1) * width; x < W; x += width) g.fillText(text, x, y);
    // a thin line of coordinates between bands
    if (row < rows - 1) {
      g.font = `600 ${Math.round(step * 0.1)}px ui-monospace, "SF Mono", Menlo, monospace`;
      g.fillStyle = "rgba(245, 244, 239, .55)";
      const small = `${coords} · `;
      const sw = g.measureText(small).width;
      for (let x = (row % 3) * 120; x < W; x += sw) g.fillText(small, x, y + step / 2);
    }
  }

  // Continents, tinted with the accent colour.
  const land = await loadImage("/images/land-2048.png");
  const tint = document.createElement("canvas");
  tint.width = W; tint.height = H;
  const t = tint.getContext("2d")!;
  t.drawImage(land, 0, 0, W, H);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = accent;
  t.fillRect(0, 0, W, H);
  g.globalAlpha = 0.93;
  g.drawImage(tint, 0, 0);
  g.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export async function createGlobe(host: HTMLElement, places: Place[], options: Options) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 4.3);

  const globe = new THREE.Group();
  scene.add(globe);
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(item: T) => (disposables.push(item), item);

  const texture = keep(await buildTexture(options));
  globe.add(new THREE.Mesh(keep(new THREE.SphereGeometry(1, 128, 96)), keep(new THREE.MeshBasicMaterial({ map: texture }))));

  // A soft rim of light around the sphere.
  const accent = new THREE.Color(options.accent);
  const glow = new THREE.Mesh(
    keep(new THREE.SphereGeometry(1.16, 64, 48)),
    keep(new THREE.ShaderMaterial({
      uniforms: { color: { value: accent } },
      vertexShader: "varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 color; varying vec3 vNormal; void main() { float i = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2); gl_FragColor = vec4(color, 1.0) * i; }",
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    })),
  );
  scene.add(glow);

  // Places: a dot and a pulsing ring on the surface.
  const byId = new Map(places.map((place) => [place.id, place]));
  const dotGeometry = keep(new THREE.SphereGeometry(1, 16, 12));
  const ringGeometry = keep(new THREE.RingGeometry(0.75, 1, 40));
  const white = keep(new THREE.MeshBasicMaterial({ color: 0xfbfbf6 }));
  const pulses: { ring: THREE.Mesh; material: THREE.MeshBasicMaterial; offset: number; id: PlaceId }[] = [];
  for (const [index, place] of places.entries()) {
    const position = toVector(place.lat, place.lon, 1.002);
    const dot = new THREE.Mesh(dotGeometry, white);
    dot.scale.setScalar(place.home ? 0.016 : 0.01);
    dot.position.copy(position);
    globe.add(dot);
    const material = keep(new THREE.MeshBasicMaterial({ color: place.home ? 0xfbfbf6 : accent, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    const ring = new THREE.Mesh(ringGeometry, material);
    ring.position.copy(position);
    ring.lookAt(position.clone().multiplyScalar(2));
    ring.scale.setScalar(place.home ? 0.05 : 0.03);
    globe.add(ring);
    pulses.push({ ring, material, offset: index * 0.37, id: place.id });
  }

  // Arcs between places, each with a light travelling along it.
  const arcMaterial = keep(new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.6, depthWrite: false }));
  const cometMaterial = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const comets: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number }[] = [];
  for (const [index, place] of places.entries()) {
    const origin = place.from && byId.get(place.from);
    if (!origin) continue;
    const start = toVector(origin.lat, origin.lon, 1.003);
    const end = toVector(place.lat, place.lon, 1.003);
    const angle = start.angleTo(end);
    const middle = start.clone().add(end).normalize().multiplyScalar(1 + 0.03 + angle * 0.32);
    const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
    globe.add(new THREE.Mesh(keep(new THREE.TubeGeometry(curve, Math.max(12, Math.round(angle * 80)), angle > 0.3 ? 0.0045 : 0.0028, 6, false)), arcMaterial));
    const mesh = new THREE.Mesh(dotGeometry, cometMaterial);
    mesh.scale.setScalar(angle > 0.3 ? 0.012 : 0.007);
    globe.add(mesh);
    comets.push({ mesh, curve, speed: angle > 0.3 ? 0.12 : 0.35, offset: index * 0.21 });
  }

  // Orientation: start over the North Atlantic, between Calgary and Belgrade.
  globe.rotation.order = "XYZ";
  const target = { x: 0.62, y: 0 };
  const facing = (lat: number, lon: number) => {
    const v = toVector(lat, lon);
    return { x: (lat * Math.PI) / 180, y: Math.atan2(-v.x, v.z) };
  };
  Object.assign(target, facing(50, -45));
  globe.rotation.set(target.x, target.y, 0);
  let focusing = false;
  let idleUntil = 0;
  let spinY = 0, spinX = 0;

  // Drag to spin, with momentum.
  let dragging = false, lastX = 0, lastY = 0;
  const canvas = renderer.domElement;
  canvas.style.touchAction = "pan-y";
  const onDown = (event: PointerEvent) => { dragging = true; focusing = false; lastX = event.clientX; lastY = event.clientY; canvas.setPointerCapture(event.pointerId); start(); };
  const onMove = (event: PointerEvent) => {
    if (!dragging) return;
    spinY = (event.clientX - lastX) * 0.006; spinX = (event.clientY - lastY) * 0.004;
    globe.rotation.y += spinY; globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + spinX, -1.1, 1.1);
    lastX = event.clientX; lastY = event.clientY; idleUntil = performance.now() + 2500;
  };
  const onUp = () => { dragging = false; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render(performance.now());
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
  let frame = 0;
  let visible = true;
  function render(now: number) {
    const seconds = now / 1000;
    if (focusing) {
      globe.rotation.y += wrap(target.y - globe.rotation.y) * 0.08;
      globe.rotation.x += (target.x - globe.rotation.x) * 0.08;
      if (Math.abs(wrap(target.y - globe.rotation.y)) < 0.002 && Math.abs(target.x - globe.rotation.x) < 0.002) focusing = false;
    } else if (!dragging) {
      if (Math.abs(spinY) > 0.0004 || Math.abs(spinX) > 0.0004) {
        globe.rotation.y += spinY; globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + spinX, -1.1, 1.1);
        spinY *= 0.94; spinX *= 0.94;
      } else if (!options.reduced && now > idleUntil) {
        globe.rotation.y += 0.0012;
      }
    }
    if (!options.reduced) {
      for (const pulse of pulses) {
        const phase = (seconds * 0.6 + pulse.offset) % 1;
        pulse.ring.scale.setScalar((byId.get(pulse.id)?.home ? 0.035 : 0.02) + phase * 0.05);
        pulse.material.opacity = (1 - phase) * 0.9;
      }
      for (const comet of comets) comet.mesh.position.copy(comet.curve.getPoint((seconds * comet.speed + comet.offset) % 1));
    } else {
      for (const comet of comets) comet.mesh.visible = false;
      for (const pulse of pulses) pulse.material.opacity = 0.6;
    }
    renderer.render(scene, camera);
  }
  const loop = (now: number) => {
    frame = 0;
    render(now);
    const moving = !options.reduced || dragging || focusing || Math.abs(spinY) > 0.0004;
    if (visible && !document.hidden && moving) frame = requestAnimationFrame(loop);
  };
  function start() { if (!frame && visible) frame = requestAnimationFrame(loop); }
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
  visibility.observe(host);
  const onVisibility = () => { if (!document.hidden) start(); };
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  start();

  return {
    /** Turn the globe so a place faces the viewer. */
    focusOn(id: PlaceId) {
      const place = byId.get(id);
      if (!place) return;
      Object.assign(target, facing(place.lat, place.lon));
      target.x = THREE.MathUtils.clamp(target.x, -1.1, 1.1);
      spinX = spinY = 0;
      focusing = true;
      idleUntil = performance.now() + 6000;
      start();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
