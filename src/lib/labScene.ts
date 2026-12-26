import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LogEvent, RuleId, Rules } from './rules';

const C = {
  ground: 0xdce3e8,
  enamel: 0xf4f7f9,
  steel: 0x9dabb5,
  ink: 0x14213a,
  red: 0xe0362c,
  blue: 0x1f4fd8,
  yellow: 0xf5b912,
};

export interface LabelTarget {
  el: HTMLElement;
  key: string;
}

interface Options {
  canvas: HTMLCanvasElement;
  labels: LabelTarget[];
  rules: Rules;
  paused: boolean;
  reducedMotion: boolean;
  onToggle: (id: RuleId) => void;
  onLog: (e: LogEvent) => void;
}

export interface LabScene {
  setRules: (r: Rules) => void;
  setPaused: (p: boolean) => void;
  /** 0 is the opening view; each whole number is the next stop on the tour. */
  setProgress: (p: number) => void;
  dispose: () => void;
}

type V3 = [number, number, number];

interface Shot {
  pos: V3;
  look: V3;
}

const SHOTS: Shot[] = [
  { pos: [-6.5, 13, 16.5], look: [0, 0, 0.2] },
  { pos: [-10.5, 4.6, 7.2], look: [-4.6, 0.9, 0] },
  { pos: [-5.2, 5.8, 6.2], look: [-0.6, 0.8, 0] },
  { pos: [1.6, 5.2, 4.2], look: [4.8, 0.8, -3] },
  { pos: [0.4, 4.8, 10.4], look: [4.8, 0.8, 3] },
];

const LANES: RuleId[] = ['web', 'dns', 'syslog', 'gui'];

const curve = (pts: V3[]) =>
  new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);

const CABLES = {
  wan: [[-3.9, 0.62, 0], [-3.2, 0.95, 0.25], [-2.5, 0.95, 0.2], [-1.7, 0.75, 0]] as V3[],
  lan: [[0.5, 0.75, -1.1], [1.1, 1.0, -1.4], [1.6, 0.95, -2.6], [2.3, 0.62, -3]] as V3[],
  opt: [[0.5, 0.75, 1.1], [1.1, 1.0, 1.4], [1.6, 0.95, 2.6], [2.3, 0.62, 3]] as V3[],
};
const lift = (pts: V3[]): V3[] => pts.map(([x, y, z]) => [x, y + 0.27, z]);
const wan = lift(CABLES.wan);
const lan = lift(CABLES.lan);
const opt = lift(CABLES.opt);
const back = (p: V3[]) => [...p].reverse();

/** Every flow is two legs that meet at the firewall, where the rule is applied. */
const FLOWS: Record<RuleId, { inbound?: V3[]; outbound: V3[]; color: number }> = {
  web: {
    inbound: [[6.6, 0.85, -2.3], [4.6, 0.85, -2.2], ...back(lan)],
    outbound: [...back(wan), [-4.6, 0.95, 0]],
    color: C.blue,
  },
  dns: {
    inbound: [[6.4, 0.85, 3.4], [4.8, 0.85, 4.1], [3, 0.85, 3.6], ...back(opt)],
    outbound: [...lan, [3.5, 0.95, -3.2]],
    color: C.yellow,
  },
  syslog: { outbound: [...opt, [3.8, 0.95, 2.8]], color: C.enamel },
  gui: {
    inbound: [[-4.6, 0.95, 0], ...wan],
    outbound: [[-1.7, 1.0, 0], [-1.2, 1.0, 0]],
    color: C.red,
  },
};

interface Packet {
  mesh: THREE.Mesh;
  rule: RuleId;
  leg: 'in' | 'out' | 'drop';
  t: number;
  path: THREE.CatmullRomCurve3;
  length: number;
  velocity: THREE.Vector3;
  carries?: LogEvent;
}

export function createLabScene(o: Options): LabScene {
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.42;

  const sun = new THREE.DirectionalLight(0xffffff, 1.55);
  sun.position.set(-7, 13, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, far: 34 });
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // ---- materials and small builders
  const mat = (color: number, roughness = 0.45) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  const M = {
    enamel: mat(C.enamel, 0.5),
    steel: mat(C.steel, 0.4),
    ink: mat(C.ink, 0.35),
    red: mat(C.red),
    blue: mat(C.blue),
    yellow: mat(C.yellow),
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, p: V3, r = 0.08, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)),
      m,
    );
    mesh.position.set(...p);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // ---- table that catches the shadow, and the board itself
  const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.16, color: C.ink }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.55;
  table.receiveShadow = true;
  scene.add(table);

  box(17, 0.5, 11, M.enamel, [0, -0.27, 0], 0.22);
  box(3.7, 0.4, 4.6, M.red, [-5.7, 0.2, 0], 0.18);
  box(5.6, 0.4, 4.2, M.blue, [5, 0.2, -2.9], 0.18);
  box(5.6, 0.4, 4.2, M.yellow, [5, 0.2, 2.9], 0.18);

  // ---- the internet
  const globe = new THREE.Group();
  globe.position.set(-5.8, 1.75, 0);
  scene.add(globe);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 32), M.enamel);
  ball.castShadow = true;
  globe.add(ball);
  const ring = (radius: number, y: number, rx: number, ry: number) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 12, 80), M.red);
    t.position.y = y;
    t.rotation.set(rx, ry, 0);
    globe.add(t);
  };
  ring(1.16, 0, Math.PI / 2, 0);
  ring(0.98, 0.62, Math.PI / 2, 0);
  ring(0.98, -0.62, Math.PI / 2, 0);
  for (let i = 0; i < 3; i++) ring(1.16, 0, 0, (i * Math.PI) / 3);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.36, 32), M.ink);
  stand.position.set(-5.8, 0.56, 0);
  stand.castShadow = true;
  scene.add(stand);

  // ---- the firewall, with one real switch per rule
  box(2.3, 1.5, 4, M.ink, [-0.6, 0.76, 0], 0.16);
  const switches = new Map<RuleId, THREE.Group>();
  const hits: THREE.Mesh[] = [];
  LANES.forEach((id, i) => {
    const z = -1.35 + i * 0.9;
    box(1.4, 0.1, 0.62, M.steel, [-0.6, 1.53, z], 0.05);
    const lever = new THREE.Group();
    lever.position.set(-0.6, 1.6, z);
    box(0.24, 0.72, 0.34, M.enamel, [0, 0.3, 0], 0.1, lever);
    scene.add(lever);
    switches.set(id, lever);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.1, 0.88),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hit.position.set(-0.6, 2, z);
    hit.userData.rule = id;
    scene.add(hit);
    hits.push(hit);
  });
  // Ports, coloured by the network they face.
  box(0.16, 0.5, 0.62, M.red, [-1.78, 0.78, 0], 0.05);
  box(0.16, 0.5, 0.62, M.blue, [0.58, 0.78, -1.1], 0.05);
  box(0.16, 0.5, 0.62, M.yellow, [0.58, 0.78, 1.1], 0.05);

  const cable = (pts: V3[], m: THREE.Material) => {
    const t = new THREE.Mesh(new THREE.TubeGeometry(curve(pts), 60, 0.11, 14), m);
    t.castShadow = t.receiveShadow = true;
    scene.add(t);
  };
  cable(CABLES.wan, M.red);
  cable(CABLES.lan, M.blue);
  cable(CABLES.opt, M.yellow);

  // ---- LAN: domain controller and two workstations
  const lampMat = new THREE.MeshBasicMaterial({ color: C.blue });
  box(1.3, 2.2, 1.5, M.enamel, [3.6, 1.5, -3.4], 0.1);
  for (let i = 0; i < 5; i++) box(1.0, 0.2, 0.06, M.steel, [3.6, 0.95 + i * 0.3, -2.64], 0.03);
  box(0.3, 0.1, 0.06, lampMat, [3.95, 2.42, -2.63], 0.02);

  const monitor = (p: V3, ry: number, screen: THREE.Material) => {
    const g = new THREE.Group();
    g.position.set(...p);
    g.rotation.y = ry;
    scene.add(g);
    box(1.35, 0.92, 0.12, M.ink, [0, 1.0, 0], 0.06, g);
    box(1.17, 0.74, 0.04, screen, [0, 1.0, 0.06], 0.02, g);
    box(0.14, 0.5, 0.12, M.steel, [0, 0.36, -0.04], 0.04, g);
    box(0.66, 0.08, 0.46, M.steel, [0, 0.06, 0], 0.03, g);
    box(1.0, 0.07, 0.34, M.enamel, [0, 0.05, 0.62], 0.03, g);
    return g;
  };
  const lanScreen = new THREE.MeshBasicMaterial({ color: 0xbcd0ff });
  monitor([5.4, 0.4, -3.7], -0.25, lanScreen);
  monitor([7, 0.4, -3.1], -0.55, lanScreen);

  // ---- OPT: Splunk, whose bars rise as logs arrive, and the internal app
  box(2, 1.9, 1.3, M.ink, [3.9, 1.35, 2.1], 0.1);
  box(1.74, 1.3, 0.05, M.enamel, [3.9, 1.5, 2.76], 0.02);
  const bars: { mesh: THREE.Mesh; value: number }[] = [];
  const barMats = [M.blue, M.yellow, M.red, M.blue, M.yellow, M.red];
  barMats.forEach((m, i) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1, 0.05).translate(0, 0.5, 0), m);
    mesh.position.set(3.27 + i * 0.252, 0.96, 2.8);
    scene.add(mesh);
    bars.push({ mesh, value: 0.2 + ((i * 37) % 10) / 22 });
  });
  const appScreen = new THREE.MeshBasicMaterial({ color: 0xffe6a0 });
  monitor([6.7, 0.4, 2.6], -0.3, appScreen);

  // ---- traffic
  const packetGeo = new RoundedBoxGeometry(0.36, 0.3, 0.36, 3, 0.07);
  const packetMats: Record<RuleId, THREE.Material> = {
    web: M.blue, dns: M.yellow, gui: M.red, syslog: M.enamel,
  };
  const paths = Object.fromEntries(
    LANES.map((id) => {
      const f = FLOWS[id];
      const inn = f.inbound ? curve(f.inbound) : null;
      const out = curve(f.outbound);
      return [id, { inn, out, inLen: inn?.getLength() ?? 0, outLen: out.getLength() }];
    }),
  ) as Record<RuleId, { inn: THREE.CatmullRomCurve3 | null; out: THREE.CatmullRomCurve3; inLen: number; outLen: number }>;

  let packets: Packet[] = [];
  let rules = o.rules;
  let paused = o.paused;

  const spawn = (rule: RuleId, carries?: LogEvent) => {
    const p = paths[rule];
    const mesh = new THREE.Mesh(packetGeo, packetMats[rule]);
    mesh.castShadow = true;
    const starts = p.inn ?? p.out;
    mesh.position.copy(starts.getPointAt(0));
    mesh.scale.setScalar(0.01);
    scene.add(mesh);
    packets.push({
      mesh, rule, carries, t: 0, path: starts,
      leg: p.inn ? 'in' : 'out',
      length: p.inn ? p.inLen : p.outLen,
      velocity: new THREE.Vector3(),
    });
  };

  const SPEED = 2.6;
  const decide = (p: Packet) => {
    const passed = rules[p.rule];
    if (rules.syslog) spawn('syslog', { rule: p.rule, passed });
    if (passed) {
      p.leg = 'out';
      p.t = 0;
      p.path = paths[p.rule].out;
      p.length = paths[p.rule].outLen;
    } else {
      // Thrown back the way it came.
      p.leg = 'drop';
      p.t = 0;
      const dir = p.path.getTangentAt(1).multiplyScalar(-2.4);
      p.velocity.set(dir.x, 3.4, dir.z + (Math.random() - 0.5) * 1.6);
    }
  };

  const tmp = new THREE.Vector3();
  const stepPackets = (dt: number) => {
    // Iterate over a copy: a decision can add a log packet.
    for (const p of [...packets]) {
      if (p.leg === 'drop') {
        p.t += dt;
        p.velocity.y -= 9 * dt;
        p.mesh.position.addScaledVector(p.velocity, dt);
        p.mesh.rotation.x += dt * 7;
        p.mesh.rotation.z += dt * 5;
        p.mesh.scale.setScalar(Math.max(0.01, 1 - p.t / 1.1));
        if (p.t > 1.1) remove(p);
        continue;
      }
      p.t += (SPEED * dt) / p.length;
      if (p.t >= 1) {
        if (p.leg === 'in') decide(p);
        else {
          if (p.carries) {
            o.onLog(p.carries);
            bars.forEach((b, i) => {
              b.value = i < bars.length - 1 ? bars[i + 1].value : 0.3 + Math.random() * 0.7;
            });
          }
          remove(p);
        }
        continue;
      }
      p.path.getPointAt(p.t, p.mesh.position);
      p.path.getTangentAt(p.t, tmp);
      p.mesh.rotation.set(0, Math.atan2(tmp.x, tmp.z), 0);
      const grow = p.leg === 'in' || p.rule === 'syslog' ? Math.min(1, p.t * 8) : 1;
      const shrink = p.leg === 'out' ? Math.min(1, (1 - p.t) * 8) : 1;
      p.mesh.scale.setScalar(Math.max(0.01, Math.min(grow, shrink)));
    }
  };
  const remove = (p: Packet) => {
    scene.remove(p.mesh);
    packets = packets.filter((q) => q !== p);
  };

  const timers: Record<'web' | 'dns' | 'gui', { every: number; left: number }> = {
    web: { every: 2.3, left: 0.1 },
    dns: { every: 2.9, left: 0.7 },
    gui: { every: 3.4, left: 0.4 },
  };
  const stepTraffic = (dt: number) => {
    for (const id of ['web', 'dns', 'gui'] as const) {
      timers[id].left -= dt;
      if (timers[id].left <= 0) {
        spawn(id);
        timers[id].left = timers[id].every;
      }
    }
    stepPackets(dt);
  };
  // Start mid-flow, so the first frame already shows a working network.
  const realLog = o.onLog;
  o.onLog = () => {};
  for (let i = 0; i < 160; i++) stepTraffic(0.05);
  o.onLog = realLog;

  // ---- pointer: drag to turn, click a switch to change a rule
  let yaw = 0;
  let yawTarget = 0;
  let drag: { x: number; yaw: number; moved: boolean } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const ruleAt = (e: PointerEvent): RuleId | null => {
    const r = o.canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(hits)[0]?.object.userData.rule ?? null;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, yaw: yawTarget, moved: false };
    o.canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (drag) {
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) drag.moved = true;
      if (drag.moved) yawTarget = THREE.MathUtils.clamp(drag.yaw - dx * 0.006, -1.1, 1.1);
      o.canvas.style.cursor = drag.moved ? 'grabbing' : '';
    } else {
      o.canvas.style.cursor = ruleAt(e) ? 'pointer' : 'grab';
    }
  };
  const up = (e: PointerEvent) => {
    if (drag && !drag.moved) {
      const id = ruleAt(e);
      if (id) o.onToggle(id);
    }
    drag = null;
    o.canvas.style.cursor = 'grab';
  };
  const cancel = () => { drag = null; };
  o.canvas.addEventListener('pointerdown', down);
  o.canvas.addEventListener('pointermove', move);
  o.canvas.addEventListener('pointerup', up);
  o.canvas.addEventListener('pointercancel', cancel);

  // ---- labels
  const anchors: Record<string, V3> = {
    internet: [-5.8, 3.25, 0],
    firewall: [-0.6, 2.75, -0.6],
    dc: [3.6, 2.95, -3.4],
    workstations: [7.3, 2.15, -3.1],
    splunk: [3.9, 2.65, 2.1],
    app: [6.7, 2.2, 2.6],
  };

  // ---- size and camera
  let width = 1;
  let height = 1;
  const resize = () => {
    const r = o.canvas.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 800 ? 1.75 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(o.canvas);
  resize();

  let goal = 0;
  let at = 0;
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const a = new THREE.Vector3();
  const placeCamera = () => {
    const i = Math.min(SHOTS.length - 2, Math.floor(at));
    const f = THREE.MathUtils.smoothstep(at - i, 0, 1);
    pos.fromArray(SHOTS[i].pos).lerp(a.fromArray(SHOTS[i + 1].pos), f);
    look.fromArray(SHOTS[i].look).lerp(a.fromArray(SHOTS[i + 1].look), f);
    const wide = width / height > 1;
    const hero = 1 - Math.min(1, at);
    // Narrow screens need the camera further back to hold the same width.
    const fit = wide
      ? THREE.MathUtils.lerp(1.12, 1.5, hero) * Math.max(1, 1.6 / camera.aspect)
      : THREE.MathUtils.lerp(1.75, Math.max(1, 1.36 / camera.aspect), hero);
    pos.sub(look).multiplyScalar(fit);
    pos.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    pos.add(look);
    camera.position.copy(pos);
    camera.lookAt(look);
    // Slide the picture away from the text: right on wide screens, up on tall ones.
    const sx = wide ? -THREE.MathUtils.lerp(0.16, 0.185, hero) * width : 0;
    const sy = wide ? -0.05 * hero * height : THREE.MathUtils.lerp(0.2, 0.035, hero) * height;
    camera.setViewOffset(width, height, sx, sy, width, height);
    camera.updateMatrixWorld();
  };

  const placeLabels = () => {
    for (const { el, key } of o.labels) {
      tmp.fromArray(anchors[key]).project(camera);
      const x = ((tmp.x + 1) / 2) * width;
      const y = ((1 - tmp.y) / 2) * height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  };

  // ---- loop
  const dcWorking = new THREE.Color(0xffe6a0);
  const dead = new THREE.Color(0x4a5668);
  const lanLive = new THREE.Color(0xbcd0ff);
  let raf = 0;
  let last = 0;
  let visible = false;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const ease = (k: number) => (o.reducedMotion ? 1 : 1 - Math.exp(-k * dt));
    at += (goal - at) * ease(6);
    if (goal > 0.3 && !drag) yawTarget = 0;
    yaw += (yawTarget - yaw) * ease(8);
    if (!paused) {
      stepTraffic(dt);
      globe.rotation.y += dt * 0.15;
    }
    switches.forEach((lever, id) => {
      const target = rules[id] ? -0.5 : 0.5;
      lever.rotation.z += (target - lever.rotation.z) * ease(16);
    });
    for (const b of bars) b.mesh.scale.y += ((rules.syslog ? b.value : 0.03) * 1.05 - b.mesh.scale.y) * ease(7);
    // Screens go dark when the service behind them is cut off.
    appScreen.color.lerp(rules.dns ? dcWorking : dead, ease(6));
    lanScreen.color.lerp(rules.web ? lanLive : dead, ease(6));
    placeCamera();
    placeLabels();
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) {
      visible = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!e.isIntersecting) {
      visible = false;
      cancelAnimationFrame(raf);
    }
  });
  io.observe(o.canvas);


  return {
    setRules: (r) => { rules = r; },
    setPaused: (p) => { paused = p; },
    setProgress: (p) => { goal = THREE.MathUtils.clamp(p, 0, SHOTS.length - 1); },
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      o.canvas.removeEventListener('pointerdown', down);
      o.canvas.removeEventListener('pointermove', move);
      o.canvas.removeEventListener('pointerup', up);
      o.canvas.removeEventListener('pointercancel', cancel);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          for (const m of [obj.material].flat()) m.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
