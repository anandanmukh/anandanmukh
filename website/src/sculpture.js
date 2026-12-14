import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

export function createSculpture(host) {
  const canvas = host.querySelector('canvas');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch { return { setMotion() {}, rotate() { host.querySelector('.sculpture-fallback').style.transform = 'rotate(35deg)'; }, dispose() {} }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setClearColor(0x090b0e, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.55;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 50);
  camera.position.set(0, 0, 9);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(environment, .04);
  scene.environment = envTarget.texture;
  environment.dispose(); pmrem.dispose();
  const ambient = new THREE.AmbientLight(0x9eafd0, .6); scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 4.5); key.position.set(-3, 5, 5); scene.add(key);
  const blue = new THREE.DirectionalLight(0x698bff, 4); blue.position.set(4, -1, 3); scene.add(blue);
  const rim = new THREE.DirectionalLight(0xc6d9ff, 3.5); rim.position.set(-4, 0, -3); scene.add(rim);

  const sculpture = new THREE.Group(); scene.add(sculpture);
  const road = new THREE.Group(); sculpture.add(road);
  const points = [];
  for (let i = 0; i < 48; i++) {
    const t = i / 48 * Math.PI * 2;
    points.push(new THREE.Vector3(2.25 * Math.sin(t), 1.67 * Math.cos(t), .95 * Math.sin(2 * t) + .12 * Math.cos(3 * t)));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
  const frames = curve.computeFrenetFrames(360, true);
  const roadShape = new THREE.Shape();
  roadShape.moveTo(-.28, -.038); roadShape.lineTo(.28, -.038); roadShape.lineTo(.28, .038); roadShape.lineTo(-.28, .038); roadShape.closePath();
  const geometry = new THREE.ExtrudeGeometry(roadShape, { steps: 360, bevelEnabled: false, extrudePath: curve });
  const roadMaterial = new THREE.MeshPhysicalMaterial({ color: 0x3d4659, roughness: .22, metalness: .92, clearcoat: .8, clearcoatRoughness: .2 });
  road.add(new THREE.Mesh(geometry, roadMaterial));
  const railMaterial = new THREE.MeshPhysicalMaterial({ color: 0xa5bedf, metalness: 1, roughness: .16, clearcoat: 1 });
  const railGeometries = [];
  [-1, 1].forEach((side) => {
    const railPoints = [];
    for (let i = 0; i < 360; i++) {
      railPoints.push(curve.getPointAt(i / 360).addScaledVector(frames.normals[i], side * .279).addScaledVector(frames.binormals[i], .048));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPoints, true);
    const railGeometry = new THREE.TubeGeometry(railCurve, 360, .018, 6, true);
    railGeometries.push(railGeometry); road.add(new THREE.Mesh(railGeometry, railMaterial));
  });
  const dashMaterial = new THREE.MeshStandardMaterial({ color: 0xe6edff, roughness: .35, metalness: .5, emissive: 0x869dd0, emissiveIntensity: .12 });
  const dashGeometry = new THREE.BoxGeometry(.018, .008, .07);
  const dashes = new THREE.InstancedMesh(dashGeometry, dashMaterial, 210);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 105; i++) {
    const t = i / 105;
    const index = Math.min(359, Math.floor(t * 360));
    const tangent = curve.getTangentAt(t);
    dummy.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(frames.normals[index], frames.binormals[index], tangent));
    [-1, 1].forEach((side, sideIndex) => {
      dummy.position.copy(curve.getPointAt(t)).addScaledVector(frames.binormals[index], side * .044);
      dummy.updateMatrix(); dashes.setMatrixAt(i * 2 + sideIndex, dummy.matrix);
    });
  }
  road.add(dashes);
  const carMaterial = new THREE.MeshPhysicalMaterial({ color: 0xc7d9ff, emissive: 0x2d64ff, emissiveIntensity: .65, metalness: .6, roughness: .18, clearcoat: 1 });
  const carGeometry = new THREE.BoxGeometry(.075, .035, .14);
  const car = new THREE.Mesh(carGeometry, carMaterial); road.add(car);
  const carLight = new THREE.PointLight(0x94b6ff, .5, .5); car.add(carLight);
  const state = { spin: 0 };
  const pointer = { x: 0, y: 0 };
  let enabled = true, visible = true, disposed = false, elapsed = 0, previousTime = 0;
  let baseX = -.18, baseY = -.36;
  road.rotation.set(.3, -.24, -.52);
  sculpture.position.x = .15;

  function render(time = 0) {
    if (disposed) return;
    const delta = previousTime ? Math.min((time - previousTime) / 1000, .04) : 0;
    previousTime = time;
    if (enabled) elapsed += delta;
    baseX += (pointer.y * .14 - .18 - baseX) * .035;
    baseY += (pointer.x * .27 - .36 - baseY) * .035;
    sculpture.rotation.x = baseX;
    sculpture.rotation.y = baseY + state.spin;
    sculpture.rotation.z = enabled ? Math.sin(elapsed * .17) * .04 : 0;
    sculpture.position.y = enabled ? Math.sin(elapsed * .35) * .04 : 0;
    const carTime = (elapsed * .018 + .15) % 1;
    const frameIndex = Math.min(359, Math.floor(carTime * 360));
    car.position.copy(curve.getPointAt(carTime)).addScaledVector(frames.binormals[frameIndex], .069).addScaledVector(frames.normals[frameIndex], .12);
    car.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(frames.normals[frameIndex], frames.binormals[frameIndex], curve.getTangentAt(carTime)));
    renderer.render(scene, camera);
  }
  function syncLoop() {
    const running = enabled && visible && !document.hidden;
    previousTime = 0;
    renderer.setAnimationLoop(running ? render : null);
    if (!running) render();
  }
  const resize = new ResizeObserver(() => {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 1 ? 10.5 : 9;
    camera.updateProjectionMatrix(); render();
  }); resize.observe(host);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncLoop(); }, { rootMargin: '150px' }); intersection.observe(host);
  const onPointer = (event) => {
    if (!enabled || event.pointerType === 'touch') return;
    const box = host.getBoundingClientRect();
    pointer.x = (event.clientX - box.left) / box.width * 2 - 1;
    pointer.y = (event.clientY - box.top) / box.height * 2 - 1;
  };
  const onLeave = () => { pointer.x = 0; pointer.y = 0; };
  host.addEventListener('pointermove', onPointer); host.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', syncLoop);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); renderer.setAnimationLoop(null); host.classList.remove('is-ready'); });
  host.classList.add('is-ready'); syncLoop();
  return {
    setMotion(value) { enabled = value; pointer.x = 0; pointer.y = 0; syncLoop(); },
    rotate() {
      gsap.killTweensOf(state);
      if (enabled) gsap.to(state, { spin: state.spin + Math.PI * .65, duration: 1.4, ease: 'power2.inOut' });
      else { state.spin += Math.PI * .65; render(); }
    },
    dispose() {
      disposed = true; renderer.setAnimationLoop(null); resize.disconnect(); intersection.disconnect();
      host.removeEventListener('pointermove', onPointer); host.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', syncLoop);
      gsap.killTweensOf(state); geometry.dispose(); railGeometries.forEach(g=>g.dispose()); dashGeometry.dispose(); carGeometry.dispose();
      roadMaterial.dispose(); railMaterial.dispose(); dashMaterial.dispose(); carMaterial.dispose(); envTarget.dispose(); renderer.dispose();
    }
  };
}
