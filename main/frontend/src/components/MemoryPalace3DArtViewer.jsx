import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function objectKind(object) {
  const name = normalize(`${object.word} ${object.name}`);
  const checks = [
    ['bed', ['bed', 'mattress', 'blanket', 'bedspread', 'comforter']],
    ['pillow', ['pillow', 'pillowcase', 'cushion']],
    ['lamp', ['lamp']],
    ['mirror', ['mirror']],
    ['curtain', ['curtain', 'blind']],
    ['wardrobe', ['wardrobe', 'closet', 'chest of drawers']],
    ['carpet', ['carpet', 'rug']],
    ['desk', ['desk', 'table', 'dressing table']],
    ['chair', ['chair']],
    ['laptop', ['laptop']],
    ['monitor', ['monitor', 'screen']],
    ['keyboard', ['keyboard']],
    ['mouse', ['mouse']],
    ['printer', ['printer', 'scanner']],
    ['window', ['window']],
    ['door', ['door']],
    ['refrigerator', ['refrigerator', 'fridge', 'freezer']],
    ['stove', ['stove', 'oven']],
    ['microwave', ['microwave']],
    ['toaster', ['toaster']],
    ['blender', ['blender']],
    ['cabinet', ['cabinet', 'cupboard']],
    ['pot', ['pot', 'pan']],
    ['bowl', ['bowl']],
    ['book', ['book', 'notebook', 'folder']],
    ['pen', ['pen', 'pencil', 'ruler']],
    ['calculator', ['calculator']]
  ];

  return checks.find(([, words]) => words.some((word) => name.includes(word)))?.[0] || 'generic';
}

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.58,
    metalness: options.metalness ?? 0.03,
    transparent: options.transparent || false,
    opacity: options.opacity ?? 1
  });
}

function addBox(group, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material(color, options));
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addCylinder(group, radiusTop, radiusBottom, height, position, color, radialSegments = 32) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments),
    material(color)
  );
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addSphere(group, radius, position, color, scale = { x: 1, y: 1, z: 1 }) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 18), material(color));
  mesh.scale.set(scale.x, scale.y, scale.z);
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addPlane(group, size, position, color, options = {}) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size.x, size.y), material(color, options));
  mesh.position.set(position.x, position.y, position.z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildBed(group, object) {
  const s = object.scale || { x: 2.6, y: 0.6, z: 1.5 };
  addBox(group, { x: s.x, y: 0.28, z: s.z }, { x: 0, y: 0.18, z: 0 }, '#8b5a2b');
  addBox(group, { x: s.x * 0.92, y: 0.28, z: s.z * 0.86 }, { x: 0, y: 0.48, z: 0 }, '#f8fafc');
  addBox(group, { x: s.x * 0.52, y: 0.1, z: s.z * 0.82 }, { x: 0.24, y: 0.68, z: 0.1 }, object.color || '#60a5fa');
  addSphere(group, 0.24, { x: -s.x * 0.3, y: 0.78, z: -s.z * 0.18 }, '#e0f2fe', { x: 1.45, y: 0.35, z: 0.82 });
  addSphere(group, 0.24, { x: -s.x * 0.3, y: 0.78, z: s.z * 0.22 }, '#e0f2fe', { x: 1.45, y: 0.35, z: 0.82 });
  addBox(group, { x: 0.16, y: 1.1, z: s.z * 1.02 }, { x: -s.x * 0.55, y: 0.62, z: 0 }, '#7c2d12');
}

function buildDesk(group, object) {
  const s = object.scale || { x: 1.6, y: 0.8, z: 0.85 };
  addBox(group, { x: s.x, y: 0.12, z: s.z }, { x: 0, y: s.y, z: 0 }, object.color || '#d97706');
  [-1, 1].forEach((x) => {
    [-1, 1].forEach((z) => addBox(group, { x: 0.1, y: s.y, z: 0.1 }, { x: x * s.x * 0.42, y: s.y * 0.45, z: z * s.z * 0.38 }, '#7c2d12'));
  });
  addBox(group, { x: s.x * 0.32, y: s.y * 0.58, z: s.z * 0.36 }, { x: s.x * 0.28, y: s.y * 0.43, z: -s.z * 0.18 }, '#b45309');
  addBox(group, { x: s.x * 0.24, y: 0.04, z: 0.04 }, { x: s.x * 0.28, y: s.y * 0.55, z: -s.z * 0.38 }, '#fde68a');
}

function buildChair(group, object) {
  const c = object.color || '#14b8a6';
  addBox(group, { x: 0.72, y: 0.14, z: 0.68 }, { x: 0, y: 0.55, z: 0 }, c);
  addBox(group, { x: 0.72, y: 0.88, z: 0.12 }, { x: 0, y: 1.0, z: -0.33 }, c);
  [-1, 1].forEach((x) => {
    [-1, 1].forEach((z) => addBox(group, { x: 0.08, y: 0.55, z: 0.08 }, { x: x * 0.28, y: 0.28, z: z * 0.25 }, '#0f766e'));
  });
}

function buildLamp(group, object) {
  addCylinder(group, 0.06, 0.06, 0.84, { x: 0, y: 0.56, z: 0 }, '#475569', 18);
  addCylinder(group, 0.34, 0.5, 0.38, { x: 0, y: 1.12, z: 0 }, object.color || '#facc15', 32);
  addCylinder(group, 0.28, 0.28, 0.08, { x: 0, y: 0.1, z: 0 }, '#64748b', 24);
  addSphere(group, 0.15, { x: 0, y: 1.25, z: 0 }, '#fde68a', { x: 1, y: 0.7, z: 1 });
}

function buildMirror(group, object) {
  addBox(group, { x: 0.98, y: 1.52, z: 0.08 }, { x: 0, y: 0.92, z: 0 }, '#7c3aed');
  addBox(group, { x: 0.82, y: 1.32, z: 0.04 }, { x: 0, y: 0.92, z: 0.05 }, '#dbeafe', { metalness: 0.15, roughness: 0.22 });
}

function buildWindow(group) {
  addBox(group, { x: 1.28, y: 1.04, z: 0.08 }, { x: 0, y: 1.2, z: 0 }, '#0ea5e9');
  addBox(group, { x: 1.1, y: 0.86, z: 0.04 }, { x: 0, y: 1.2, z: 0.05 }, '#bae6fd', { transparent: true, opacity: 0.72 });
  addBox(group, { x: 0.06, y: 0.94, z: 0.06 }, { x: 0, y: 1.2, z: 0.1 }, '#0284c7');
  addBox(group, { x: 1.12, y: 0.06, z: 0.06 }, { x: 0, y: 1.2, z: 0.1 }, '#0284c7');
}

function buildDoor(group) {
  addBox(group, { x: 0.92, y: 2.12, z: 0.12 }, { x: 0, y: 1.06, z: 0 }, '#a16207');
  addBox(group, { x: 0.68, y: 0.72, z: 0.04 }, { x: 0, y: 1.34, z: 0.08 }, '#854d0e');
  addSphere(group, 0.06, { x: 0.32, y: 1.05, z: 0.1 }, '#fde68a');
}

function buildWardrobe(group, object) {
  addBox(group, { x: 1.2, y: 2.05, z: 0.7 }, { x: 0, y: 1.02, z: 0 }, object.color || '#92400e');
  addBox(group, { x: 0.04, y: 1.8, z: 0.74 }, { x: 0, y: 1.02, z: 0.02 }, '#78350f');
  addSphere(group, 0.045, { x: -0.12, y: 1.02, z: 0.4 }, '#fde68a');
  addSphere(group, 0.045, { x: 0.12, y: 1.02, z: 0.4 }, '#fde68a');
}

function buildLaptop(group) {
  addBox(group, { x: 0.9, y: 0.06, z: 0.55 }, { x: 0, y: 0.5, z: 0.1 }, '#334155');
  const screen = addBox(group, { x: 0.88, y: 0.58, z: 0.05 }, { x: 0, y: 0.84, z: -0.18 }, '#0f172a');
  screen.rotation.x = -0.18;
  addBox(group, { x: 0.74, y: 0.42, z: 0.03 }, { x: 0, y: 0.85, z: -0.15 }, '#38bdf8', { metalness: 0.1, roughness: 0.2 });
}

function buildMonitor(group, object) {
  addBox(group, { x: 1.15, y: 0.72, z: 0.08 }, { x: 0, y: 1.18, z: 0 }, '#0f172a');
  addBox(group, { x: 0.98, y: 0.56, z: 0.04 }, { x: 0, y: 1.18, z: 0.05 }, object.color || '#38bdf8');
  addBox(group, { x: 0.14, y: 0.45, z: 0.12 }, { x: 0, y: 0.64, z: 0 }, '#334155');
  addBox(group, { x: 0.62, y: 0.08, z: 0.36 }, { x: 0, y: 0.4, z: 0 }, '#334155');
}

function buildKeyboard(group) {
  addBox(group, { x: 1.1, y: 0.08, z: 0.36 }, { x: 0, y: 0.38, z: 0 }, '#475569');
  for (let i = 0; i < 8; i += 1) {
    addBox(group, { x: 0.08, y: 0.03, z: 0.05 }, { x: -0.42 + i * 0.12, y: 0.44, z: 0.01 }, '#cbd5e1');
  }
}

function buildMouse(group) {
  addSphere(group, 0.25, { x: 0, y: 0.4, z: 0 }, '#111827', { x: 0.8, y: 0.32, z: 1.1 });
  addBox(group, { x: 0.02, y: 0.03, z: 0.18 }, { x: 0, y: 0.5, z: -0.04 }, '#94a3b8');
}

function buildPrinter(group) {
  addBox(group, { x: 1.0, y: 0.46, z: 0.72 }, { x: 0, y: 0.48, z: 0 }, '#64748b');
  addBox(group, { x: 0.74, y: 0.06, z: 0.58 }, { x: 0, y: 0.74, z: 0.02 }, '#f8fafc');
  addBox(group, { x: 0.78, y: 0.05, z: 0.52 }, { x: 0, y: 0.23, z: 0.18 }, '#e2e8f0');
}

function buildRefrigerator(group) {
  addBox(group, { x: 0.92, y: 2.0, z: 0.74 }, { x: 0, y: 1.0, z: 0 }, '#e2e8f0');
  addBox(group, { x: 0.04, y: 1.72, z: 0.04 }, { x: 0.36, y: 1.0, z: 0.4 }, '#94a3b8');
  addBox(group, { x: 0.86, y: 0.04, z: 0.04 }, { x: 0, y: 1.36, z: 0.4 }, '#cbd5e1');
}

function buildStove(group) {
  addBox(group, { x: 1.12, y: 0.72, z: 0.82 }, { x: 0, y: 0.4, z: 0 }, '#334155');
  [-0.28, 0.28].forEach((x) => {
    [-0.18, 0.18].forEach((z) => addCylinder(group, 0.12, 0.12, 0.03, { x, y: 0.78, z }, '#0f172a', 24));
  });
  addBox(group, { x: 0.78, y: 0.34, z: 0.04 }, { x: 0, y: 0.34, z: 0.43 }, '#94a3b8');
}

function buildMicrowave(group) {
  addBox(group, { x: 0.9, y: 0.52, z: 0.5 }, { x: 0, y: 0.56, z: 0 }, '#64748b');
  addBox(group, { x: 0.52, y: 0.32, z: 0.04 }, { x: -0.12, y: 0.57, z: 0.27 }, '#0f172a');
  addBox(group, { x: 0.12, y: 0.32, z: 0.04 }, { x: 0.32, y: 0.57, z: 0.27 }, '#cbd5e1');
}

function buildToaster(group, object) {
  addBox(group, { x: 0.62, y: 0.4, z: 0.42 }, { x: 0, y: 0.42, z: 0 }, object.color || '#f97316');
  addBox(group, { x: 0.44, y: 0.03, z: 0.08 }, { x: 0, y: 0.65, z: 0 }, '#475569');
}

function buildBlender(group) {
  addCylinder(group, 0.22, 0.28, 0.36, { x: 0, y: 0.36, z: 0 }, '#16a34a', 24);
  addCylinder(group, 0.22, 0.16, 0.46, { x: 0, y: 0.78, z: 0 }, '#bae6fd', 24);
  addBox(group, { x: 0.36, y: 0.06, z: 0.36 }, { x: 0, y: 1.03, z: 0 }, '#0f172a');
}

function buildCabinet(group, object) {
  addBox(group, { x: 1.16, y: 1.55, z: 0.6 }, { x: 0, y: 0.78, z: 0 }, object.color || '#b45309');
  addBox(group, { x: 0.04, y: 1.34, z: 0.64 }, { x: 0, y: 0.78, z: 0.03 }, '#78350f');
  addSphere(group, 0.045, { x: -0.12, y: 0.78, z: 0.34 }, '#fde68a');
  addSphere(group, 0.045, { x: 0.12, y: 0.78, z: 0.34 }, '#fde68a');
}

function buildPot(group) {
  addCylinder(group, 0.28, 0.24, 0.28, { x: 0, y: 0.42, z: 0 }, '#94a3b8', 32);
  addCylinder(group, 0.3, 0.3, 0.04, { x: 0, y: 0.58, z: 0 }, '#64748b', 32);
  addSphere(group, 0.08, { x: 0, y: 0.63, z: 0 }, '#334155');
}

function buildBowl(group, object) {
  addSphere(group, 0.32, { x: 0, y: 0.42, z: 0 }, object.color || '#f9a8d4', { x: 1, y: 0.42, z: 1 });
  addSphere(group, 0.24, { x: 0, y: 0.48, z: 0 }, '#fff7ed', { x: 1, y: 0.24, z: 1 });
}

function buildBook(group, object) {
  addBox(group, { x: 0.62, y: 0.1, z: 0.82 }, { x: 0, y: 0.4, z: 0 }, object.color || '#8b5cf6');
  addBox(group, { x: 0.05, y: 0.11, z: 0.84 }, { x: -0.28, y: 0.41, z: 0 }, '#f8fafc');
}

function buildPen(group, object) {
  const pen = addCylinder(group, 0.04, 0.04, 0.9, { x: 0, y: 0.42, z: 0 }, object.color || '#ef4444', 16);
  pen.rotation.z = Math.PI / 2;
  addCylinder(group, 0.05, 0.0, 0.18, { x: 0.54, y: 0.42, z: 0 }, '#111827', 16).rotation.z = Math.PI / 2;
}

function buildCalculator(group) {
  addBox(group, { x: 0.48, y: 0.12, z: 0.66 }, { x: 0, y: 0.42, z: 0 }, '#334155');
  addBox(group, { x: 0.34, y: 0.03, z: 0.12 }, { x: 0, y: 0.5, z: -0.2 }, '#bfdbfe');
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      addBox(group, { x: 0.06, y: 0.03, z: 0.06 }, { x: -0.12 + col * 0.12, y: 0.51, z: -0.02 + row * 0.1 }, '#e2e8f0');
    }
  }
}

function buildGeneric(group, object) {
  addSphere(group, 0.38, { x: 0, y: 0.58, z: 0 }, object.color || '#2563eb', { x: 1, y: 0.86, z: 1 });
  addCylinder(group, 0.28, 0.34, 0.18, { x: 0, y: 0.18, z: 0 }, '#cbd5e1', 28);
}

function buildObject(group, object) {
  const kind = objectKind(object);
  const builders = {
    bed: buildBed,
    pillow: buildBowl,
    lamp: buildLamp,
    mirror: buildMirror,
    curtain: buildWindow,
    wardrobe: buildWardrobe,
    carpet: (target, item) => addBox(target, { x: item.scale?.x || 2.4, y: 0.04, z: item.scale?.z || 1.5 }, { x: 0, y: 0.05, z: 0 }, item.color || '#a7f3d0'),
    desk: buildDesk,
    chair: buildChair,
    laptop: buildLaptop,
    monitor: buildMonitor,
    keyboard: buildKeyboard,
    mouse: buildMouse,
    printer: buildPrinter,
    window: buildWindow,
    door: buildDoor,
    refrigerator: buildRefrigerator,
    stove: buildStove,
    microwave: buildMicrowave,
    toaster: buildToaster,
    blender: buildBlender,
    cabinet: buildCabinet,
    pot: buildPot,
    bowl: buildBowl,
    book: buildBook,
    pen: buildPen,
    calculator: buildCalculator,
    generic: buildGeneric
  };

  builders[kind](group, object);
}

function makeLabelTexture(text, subtext) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.roundRect(14, 14, 612, 192, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 48px Arial';
  ctx.fillText(String(text || '').toUpperCase().slice(0, 18), 38, 88);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = '700 32px Arial';
  ctx.fillText(String(subtext || '').slice(0, 32), 38, 142);

  return new THREE.CanvasTexture(canvas);
}

function addLabel(scene, object) {
  const texture = makeLabelTexture(object.word, object.meaningVi || object.name);
  const labelMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(labelMaterial);
  const scale = object.scale || { y: 1 };
  sprite.position.set(object.position.x, object.position.y + Math.max(scale.y || 1, 0.6) + 0.55, object.position.z);
  sprite.scale.set(1.75, 0.62, 1);
  scene.add(sprite);
  return { texture, labelMaterial, sprite };
}

function addRoom(scene, room) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, 0.06, room.depth),
    material('#edf2f7', { roughness: 0.95 })
  );
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  const floorGrid = new THREE.GridHelper(Math.max(room.width, room.depth), 14, '#94a3b8', '#cbd5e1');
  floorGrid.position.y = 0.02;
  scene.add(floorGrid);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, room.height, 0.08),
    material('#f8fafc', { roughness: 0.9 })
  );
  backWall.position.set(0, room.height / 2, -room.depth / 2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, room.height, room.depth),
    material('#eef2ff', { roughness: 0.9 })
  );
  leftWall.position.set(-room.width / 2, room.height / 2, 0);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, room.height, room.depth * 0.46),
    material('#f1f5f9', { roughness: 0.9 })
  );
  rightWall.position.set(room.width / 2, room.height / 2, -room.depth * 0.27);
  scene.add(rightWall);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 48),
    material('#d1fae5', { roughness: 0.9 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.4, 0.03, 0.65);
  rug.receiveShadow = true;
  scene.add(rug);
}

function addSceneObject(scene, object) {
  const group = new THREE.Group();
  group.position.set(object.position.x, object.position.y, object.position.z);
  buildObject(group, object);
  scene.add(group);
  const labelAssets = addLabel(scene, object);
  return { group, ...labelAssets };
}

function disposeObject(object) {
  object.traverse?.((child) => {
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) {
      child.material.forEach((item) => item.dispose?.());
    } else {
      child.material?.dispose?.();
    }
  });
}

export function MemoryPalace3DArtViewer({ scene3d }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !scene3d?.objects?.length) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');

    const camera = new THREE.PerspectiveCamera(46, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(5.8, 4.2, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);
    controls.minDistance = 4;
    controls.maxDistance = 15;

    scene.add(new THREE.HemisphereLight('#ffffff', '#cbd5e1', 1.45));

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(3.5, 6, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    const fillLight = new THREE.PointLight('#bfdbfe', 1.1, 12);
    fillLight.position.set(-3.2, 2.6, 3.2);
    scene.add(fillLight);

    addRoom(scene, scene3d.room || { width: 8.8, height: 3.4, depth: 7.4 });
    const assets = scene3d.objects.map((object) => addSceneObject(scene, object));

    let frameId = 0;
    const render = () => {
      frameId = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      assets.forEach((asset) => {
        scene.remove(asset.group);
        scene.remove(asset.sprite);
        disposeObject(asset.group);
        asset.texture.dispose();
        asset.labelMaterial.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [scene3d]);

  return <div ref={containerRef} className="h-[620px] w-full overflow-hidden rounded-lg bg-slate-50" />;
}
