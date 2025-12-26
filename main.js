import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import Particles from "./Particles";

const PARTICLES_NUM = 30;

// Canvas & Container
const canvas = document.getElementById("webgl");
const container = document.getElementById("webgl-container");
const sizes = {
  width: container.clientWidth,
  height: container.clientHeight,
};

// Scene
const scene = new THREE.Scene();

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);

// Camera
const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height);
camera.position.set(sizes.width, sizes.height / 2, sizes.width);
camera.lookAt(0, sizes.height / 2, 0);
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true,
});
renderer.setClearColor(0xffffff, 0);
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Clock & Mouse
const clock = new THREE.Clock();
const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

// Particles
const initPositions = [];
for (let i = 0; i < PARTICLES_NUM; i++) {
  initPositions[i] = new THREE.Vector3(
    sizes.width * Math.random(),
    -sizes.height * Math.random(),
    sizes.width * Math.random()
  );
}

const bubbles = new Particles(initPositions);
bubbles.floatUp();
scene.add(bubbles.group);

// Camera Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Animation Loop
const update = () => {
  const delta = clock.getDelta();
  const elapsedTime = clock.getElapsedTime();
  bubbles.update(sizes, delta, elapsedTime);

  controls.update();
  renderer.render(scene, camera);

  window.requestAnimationFrame(update);
};

// Mouse Event
canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const mousePos3D = new THREE.Vector3();
  raycaster.ray.intersectPlane(planeZ, mousePos3D);

  if (mousePos3D) {
    bubbles.setMousePosition(mousePos3D.x, mousePos3D.y, mousePos3D.z);
  }
});

// Resize Handler
window.addEventListener("resize", () => {
  sizes.width = container.clientWidth;
  sizes.height = container.clientHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

update();
