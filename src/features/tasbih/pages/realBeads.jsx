// مسبحة 3D متل العقيق الخمري بشرّابة فضة ودهب
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// مفتاح wood هو الافتراضي بالصفحة
export const materials = {
  wood: {
    label: "عقيق أحمر",
    colors: ["#d0414d", "#6d0712", "#2a0005"],
    bead: "#5c040c",
  },
  amber: {
    label: "كهرمان",
    colors: ["#ffd36b", "#c2600a", "#4a1802"],
    bead: "#b85a06",
  },
  black: {
    label: "عقيق أسود",
    colors: ["#7d818c", "#15161b", "#020203"],
    bead: "#0b0b0e",
  },
};

// نقطة مضيئة ناعمة للدوّامة
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.3, "#ffd98acc");
  fill.addColorStop(1, "#ffd98a00");
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createBeads(canvas, getState) {
  let w, h, r, R;
  let sway = 0; // ميلان المسبحة
  let velocity = 0;
  let offset = getState().count;
  let frame;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment()).texture; // انعكاسات اللمعة
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 8000);
  const sun = new THREE.DirectionalLight("#ffe2bd", 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  scene.add(sun);

  const make = (geometry, material, parent = scene) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const bead = new THREE.MeshPhysicalMaterial({
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const silver = new THREE.MeshStandardMaterial({
    color: "#d5d5d8",
    metalness: 1,
    roughness: 0.3,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: "#d9a43c",
    metalness: 1,
    roughness: 0.25,
  });
  const ball = new THREE.SphereGeometry(1, 40, 28);
  const disc = new THREE.TorusGeometry(1, 0.16, 10, 40);
  const rod = new THREE.CylinderGeometry(1, 1, 1, 10);
  const cone = new THREE.ConeGeometry(1, 1, 24);

  // الدوّامة: 4 أذرع بتلف، ونجوم خفيفة
  const DOTS = 1200;
  const dots = Array.from({ length: DOTS }, (_, i) => ({
    arm: ((i % 4) * Math.PI) / 2 + Math.random() * 0.45,
    r: Math.random(),
  }));
  const glow = glowTexture();
  const galaxy = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({
      map: glow,
      size: 9,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const positions = new THREE.BufferAttribute(new Float32Array(DOTS * 3), 3);
  const colors = new THREE.BufferAttribute(new Float32Array(DOTS * 3), 3);
  galaxy.geometry.setAttribute("position", positions);
  galaxy.geometry.setAttribute("color", colors);
  galaxy.frustumCulled = false;
  scene.add(galaxy);
  let spin = 0;
  let boost = 0;
  let lastCount = getState().count;

  const beads = Array.from({ length: 33 }, () => make(ball, bead));
  const spacers = [10, 21].map((i) => ({ i, mesh: make(disc, silver) }));
  // الإمام: قطعة طويلة مخروطة
  const profile = [
    [0.1, -2],
    [0.45, -1.7],
    [0.35, -1.2],
    [0.7, -0.5],
    [0.95, 0.4],
    [0.75, 1.1],
    [0.35, 1.4],
    [0.55, 1.7],
    [0.1, 2],
  ];
  const imam = make(
    new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    ),
    bead,
  );

  // الشرّابة: تلات سلاسل، كل وحدة بحبة وقرص (القياس بوحدة نص قطر الحبة)
  const tassel = new THREE.Group();
  scene.add(tassel);
  [-1, 0, 1].forEach((side) => {
    const strand = new THREE.Group();
    strand.rotation.z = side * 0.2;
    tassel.add(strand);
    const part = (geometry, material, y, x, sy = x, z = x) => {
      const mesh = make(geometry, material, strand);
      mesh.position.y = -y;
      mesh.scale.set(x, sy, z);
    };
    const long = side ? 4.6 : 5.2;
    part(rod, silver, long / 2, 0.07, long);
    part(cone, gold, long + 0.25, 0.5, 0.5);
    part(ball, bead, long + 1.1, 0.65, 0.85);
    part(cone, gold, long + 1.9, 0.45, -0.4, 0.45);
    part(ball, silver, long + 2.5, 0.32, 0.32);
    part(disc, silver, long + 3.45, 0.6);
    part(disc, silver, long + 3.45, 0.3);
  });

  const world = (p, z = 0) => new THREE.Vector3(p.x - w / 2, h / 2 - p.y, z);
  const up = new THREE.Vector3(0, 1, 0);

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    const distance = h / 2 / Math.tan(Math.PI / 12);
    camera.aspect = w / h;
    camera.position.set(0, 0, distance); // هيك كل وحدة = بكسل
    camera.updateProjectionMatrix();
    R = Math.min(w * 0.38, h * 0.3); // نص قطر الدائرة
    r = (Math.PI * R) / 34; // حتى الحبّات يتلاصقوا
    sun.position.set(-w * 0.4, h * 0.5, 900);
    const c = sun.shadow.camera;
    c.left = c.bottom = -Math.max(w, h) * 0.8;
    c.right = c.top = Math.max(w, h) * 0.8;
    c.far = 3000;
    c.updateProjectionMatrix();
  };

  const draw = () => {
    const state = getState();
    bead.color.set((materials[state.material] ?? materials.wood).bead);
    // كل تسبيحة بتعطي الدوّامة دفعة
    if (state.count !== lastCount) {
      boost = 0;
      lastCount = state.count;
    }
    boost *= 0.95;
    const speed = 0.003 + boost * 0.035;
    spin += speed;
    const reach = Math.max(w, h) * 0.6;
    dots.forEach((d, i) => {
      d.r -= speed * 0.16;
      if (d.r < 0) d.r += 1;
      const angle = d.arm + spin + d.r * 6;
      const radius = R + r * 2.5 + d.r * reach + boost * 25;
      positions.setXYZ(
        i,
        Math.cos(angle) * radius,
        h * 0.04 + Math.sin(angle) * radius,
        -150,
      );
      const light = Math.sin(d.r * Math.PI) * (0.55 + boost * 0.4);
      colors.setXYZ(i, light, light * 0.82, light * (i % 5 ? 0.5 : 1));
    });
    positions.needsUpdate = colors.needsUpdate = true;
    offset += (state.count - offset) * 0.18;

    velocity = (velocity - sway * 0.02) * 0.94;
    sway += velocity;
    // نقطة على الدائرة: 0 هي الشمال، ومنمشي مع عقارب الساعة
    const onRing = (turn) => {
      const a = Math.PI + turn * Math.PI * 2 + sway;
      return { x: w / 2 + Math.cos(a) * R, y: h * 0.46 + Math.sin(a) * R };
    };
    // مكان واتجاه العنصر رقم i على الحلقة
    const place = (mesh, i) => {
      const turn = (i + offset - 33) / 34; // الإمام (33) بيبلّش عالشمال
      const a = world(onRing(turn));
      const b = world(onRing(turn + 0.002));
      mesh.position.copy(a);
      const direction = b.sub(a).normalize();
      mesh.quaternion.setFromUnitVectors(up, direction);
      return direction;
    };

    beads.forEach((mesh, i) => {
      place(mesh, i);
      mesh.scale.set(r * 0.82, r * 0.98, r * 0.82);
    });
    spacers.forEach(({ i, mesh }) => {
      place(mesh, i + 0.5);
      mesh.rotateX(Math.PI / 2);
      mesh.scale.setScalar(r * 0.55);
    });
    const direction = place(imam, 33);
    imam.scale.setScalar(r * 0.9);
    // الشرّابة بتتعلق من الطرف الواطي للإمام وبتتمايل
    const end = direction.y > 0 ? -1 : 1;
    tassel.position
      .copy(imam.position)
      .addScaledVector(direction, end * r * 1.7);
    tassel.rotation.z = -0.25 - velocity * 20;
    tassel.scale.setScalar(r * 0.85);

    thread.geometry.setFromPoints(
      Array.from({ length: 97 }, (_, i) => world(onRing(i / 96))),
    );
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };

  const thread = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "#c9a86a" }),
  );
  thread.frustumCulled = false;
  scene.add(thread);

  // دفشة للمسبحة
  const push = (x, y, force) => {
    velocity += force * 0.0012;
  };

  resize();
  draw();
  window.addEventListener("resize", resize);
  return {
    push,
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      pmrem.dispose();
      renderer.dispose();
      glow.dispose();
      galaxy.geometry.dispose();
    },
  };
}
