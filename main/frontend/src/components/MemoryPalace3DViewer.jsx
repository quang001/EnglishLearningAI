import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function makeLabelTexture(text, subtext) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(17, 24, 39, 0.92)';
  ctx.roundRect(12, 12, 488, 168, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Arial';
  ctx.fillText(text.toUpperCase(), 36, 78);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'bold 30px Arial';
  ctx.fillText(subtext.slice(0, 26), 36, 128);

  return new THREE.CanvasTexture(canvas);
}

function addLabel(scene, object) {
  const texture = makeLabelTexture(object.word, object.meaningVi || object.name);
  const labelMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(labelMaterial);
  sprite.position.set(object.position.x, object.position.y + object.scale.y + 0.55, object.position.z);
  sprite.scale.set(1.55, 0.58, 1);
  scene.add(sprite);
  return { texture, labelMaterial, sprite };
}

function addRoom(scene, room) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, 0.05, room.depth),
    new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.9 })
  );
  floor.position.y = -0.04;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(room.width, room.height, 0.08),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 })
  );
  backWall.position.set(0, room.height / 2, -room.depth / 2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, room.height, room.depth),
    new THREE.MeshStandardMaterial({ color: '#eef2ff', roughness: 0.85 })
  );
  leftWall.position.set(-room.width / 2, room.height / 2, 0);
  scene.add(leftWall);

  const grid = new THREE.GridHelper(Math.max(room.width, room.depth), 12, '#94a3b8', '#cbd5e1');
  grid.position.y = 0.02;
  scene.add(grid);
}

function addSceneObject(scene, object) {
  const geometry = new THREE.BoxGeometry(object.scale.x, object.scale.y, object.scale.z);
  const meshMaterial = new THREE.MeshStandardMaterial({
    color: object.color,
    roughness: 0.55,
    metalness: 0.05
  });
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.position.set(object.position.x, object.position.y, object.position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const labelAssets = addLabel(scene, object);
  return { geometry, meshMaterial, mesh, ...labelAssets };
}

export function MemoryPalace3DViewer({ scene3d }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !scene3d?.objects?.length) {
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(5.5, 4.1, 6.2);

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
    controls.maxDistance = 14;

    const ambient = new THREE.AmbientLight('#ffffff', 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    keyLight.position.set(3, 6, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    addRoom(scene, scene3d.room || { width: 8, height: 3.2, depth: 7 });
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
        scene.remove(asset.mesh);
        scene.remove(asset.sprite);
        asset.geometry.dispose();
        asset.meshMaterial.dispose();
        asset.texture.dispose();
        asset.labelMaterial.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [scene3d]);

  return <div ref={containerRef} className="h-[540px] w-full overflow-hidden rounded-lg bg-slate-50" />;
}
