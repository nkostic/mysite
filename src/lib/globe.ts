// The places globe: a three.js scene, loaded on demand by JourneyGlobe.svelte.
// Minimal and monochrome: continents as a fine grid of dots, a faint graticule, thin arcs to the hub.
import * as THREE from "three";
import type { Place, PlaceId } from "$lib/journey";

export type GlobeColors = { ink: string; base: string; accent: string; hub: string };
type Options = { reduced: boolean; colors: GlobeColors; hub: PlaceId; highlighted?: PlaceId[] };

/** Position on a sphere, matching THREE.SphereGeometry UVs (equirectangular textures). */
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

/** White dots where there is land and a faint graticule, on a transparent texture. The material tints it. */
async function buildTexture() {
  const W = 4096, H = 2048;
  const land = await loadImage("/images/land-2048.png");
  const sample = document.createElement("canvas");
  sample.width = 1024; sample.height = 512;
  const sg = sample.getContext("2d", { willReadFrequently: true })!;
  sg.drawImage(land, 0, 0, 1024, 512);
  const mask = sg.getImageData(0, 0, 1024, 512).data;
  const isLand = (lat: number, lon: number) => {
    const x = Math.min(1023, Math.max(0, Math.floor(((lon + 180) / 360) * 1024)));
    const y = Math.min(511, Math.max(0, Math.floor(((90 - lat) / 180) * 512)));
    return mask[(y * 1024 + x) * 4 + 3] > 128;
  };

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d")!;

  // graticule every 30 degrees
  g.strokeStyle = "rgba(255, 255, 255, .14)";
  g.lineWidth = 2;
  for (let lat = -60; lat <= 60; lat += 30) { const y = ((90 - lat) / 180) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let lon = -180; lon < 180; lon += 30) { const x = ((lon + 180) / 360) * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }

  // land as evenly spaced dots: rows every 1.25 degrees, columns widened by latitude so dots stay even on the sphere
  g.fillStyle = "#fff";
  const step = 1.25;
  for (let lat = -84; lat <= 84; lat += step) {
    const stretch = 1 / Math.max(0.15, Math.cos((lat * Math.PI) / 180));
    const y = ((90 - lat) / 180) * H;
    for (let lon = -180; lon < 180; lon += step * stretch) {
      if (!isLand(lat, lon)) continue;
      g.beginPath();
      g.ellipse(((lon + 180) / 360) * W, y, 3.2 * stretch, 3.2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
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

  // A solid base so the far side never shows through, with the dotted continents over it.
  const baseMaterial = keep(new THREE.MeshBasicMaterial({ color: options.colors.base }));
  globe.add(new THREE.Mesh(keep(new THREE.SphereGeometry(0.995, 96, 64)), baseMaterial));
  const inkMaterial = keep(new THREE.MeshBasicMaterial({ map: keep(await buildTexture()), color: options.colors.ink, transparent: true, depthWrite: false }));
  globe.add(new THREE.Mesh(keep(new THREE.SphereGeometry(1, 128, 96)), inkMaterial));

  // Places as small dots; the hub gets a slowly pulsing ring.
  const byId = new Map(places.map((place) => [place.id, place]));
  const dotGeometry = keep(new THREE.SphereGeometry(1, 16, 12));
  const pointMaterial = keep(new THREE.MeshBasicMaterial({ color: options.colors.ink }));
  // The hub (Calgary) is red: its dot and its pulsing ring.
  const hubMaterial = keep(new THREE.MeshBasicMaterial({ color: options.colors.hub }));
  const ringMaterial = keep(new THREE.MeshBasicMaterial({ color: options.colors.hub, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  let hubRing: THREE.Mesh | null = null;
  for (const place of places) {
    const position = toVector(place.lat, place.lon, 1.004);
    const dot = new THREE.Mesh(dotGeometry, place.id === options.hub ? hubMaterial : pointMaterial);
    dot.scale.setScalar(place.id === options.hub ? 0.016 : 0.011);
    dot.position.copy(position);
    globe.add(dot);
    if (place.id === options.hub) {
      hubRing = new THREE.Mesh(keep(new THREE.RingGeometry(0.8, 1, 48)), ringMaterial);
      hubRing.position.copy(position);
      hubRing.lookAt(position.clone().multiplyScalar(2));
      hubRing.scale.setScalar(0.035);
      globe.add(hubRing);
    }
  }

  // Every place connects to the hub with a thin arc, and a small dot travels along each.
  const hub = byId.get(options.hub)!;
  const arcMaterial = keep(new THREE.MeshBasicMaterial({ color: options.colors.ink, transparent: true, opacity: 0.55, depthWrite: false }));
  // Highlighted places get a slightly thicker arc that fades from the hub's red to the accent green, and a
  // traveller that changes colour on the way.
  const accentArcMaterial = keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }));
  const gradients: { geometry: THREE.TubeGeometry; segments: number }[] = [];
  const hubColor = new THREE.Color(options.colors.hub), accentColor = new THREE.Color(options.colors.accent);
  const paint = ({ geometry, segments }: { geometry: THREE.TubeGeometry; segments: number }) => {
    const ring = geometry.parameters.radialSegments + 1;
    const colors = new Float32Array((segments + 1) * ring * 3);
    const color = new THREE.Color();
    for (let i = 0; i <= segments; i++) {
      color.copy(hubColor).lerp(accentColor, i / segments);
      for (let j = 0; j < ring; j++) colors.set([color.r, color.g, color.b], (i * ring + j) * 3);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  };
  const travellers: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number; blend?: THREE.MeshBasicMaterial }[] = [];
  for (const [index, place] of places.entries()) {
    if (place.id === options.hub) continue;
    const start = toVector(hub.lat, hub.lon, 1.004);
    const end = toVector(place.lat, place.lon, 1.004);
    const angle = start.angleTo(end);
    const middle = start.clone().add(end).normalize().multiplyScalar(1 + 0.02 + angle * 0.28);
    const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
    const accent = options.highlighted?.includes(place.id) ?? false;
    const thickness = (angle > 0.3 ? 0.0028 : 0.0018) * (accent ? 1.8 : 1);
    const segments = Math.max(16, Math.round(angle * 90));
    const geometry = keep(new THREE.TubeGeometry(curve, segments, thickness, 6, false));
    if (accent) { gradients.push({ geometry, segments }); paint(gradients.at(-1)!); }
    globe.add(new THREE.Mesh(geometry, accent ? accentArcMaterial : arcMaterial));
    const blend = accent ? keep(new THREE.MeshBasicMaterial({ color: options.colors.accent })) : undefined;
    const mesh = new THREE.Mesh(dotGeometry, blend ?? pointMaterial);
    mesh.scale.setScalar(accent ? 0.009 : 0.006);
    globe.add(mesh);
    travellers.push({ mesh, curve, speed: angle > 0.3 ? 0.1 : 0.3, offset: index * 0.23, blend });
  }

  // Start over the hub's side of the world, tilted so the long arcs sweep across the top.
  globe.rotation.order = "XYZ";
  const facing = (lat: number, lon: number) => { const v = toVector(lat, lon); return { x: (lat * Math.PI) / 180, y: Math.atan2(-v.x, v.z) }; };
  const target = facing(46, -80);
  globe.rotation.set(target.x, target.y, 0);
  let focusing = false, idleUntil = 0, spinY = 0, spinX = 0;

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
  let frame = 0, visible = true;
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
        globe.rotation.y += 0.0009;
      }
    }
    if (!options.reduced) {
      for (const traveller of travellers) {
        const t = (seconds * traveller.speed + traveller.offset) % 1;
        traveller.mesh.position.copy(traveller.curve.getPoint(t));
        traveller.blend?.color.copy(hubColor).lerp(accentColor, t);
      }
      if (hubRing) { const phase = (seconds * 0.5) % 1; hubRing.scale.setScalar(0.025 + phase * 0.04); ringMaterial.opacity = 1 - phase; }
    } else {
      for (const traveller of travellers) traveller.mesh.visible = false;
    }
    renderer.render(scene, camera);
  }
  const loop = (now: number) => {
    frame = 0;
    render(now);
    if (visible && !document.hidden && (!options.reduced || dragging || focusing || Math.abs(spinY) > 0.0004)) frame = requestAnimationFrame(loop);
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
    /** Follow the site theme: dark ink on a light disc, or bright ink on a dark one. */
    setColors(colors: GlobeColors) {
      baseMaterial.color.set(colors.base);
      for (const material of [inkMaterial, pointMaterial, arcMaterial]) material.color.set(colors.ink);
      for (const material of [hubMaterial, ringMaterial]) material.color.set(colors.hub);
      hubColor.set(colors.hub); accentColor.set(colors.accent);
      for (const gradient of gradients) paint(gradient);
      render(performance.now());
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
