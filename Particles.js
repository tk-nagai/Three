import * as THREE from "three";

export default class Particles {
  group = new THREE.Group();
  particles = [];
  particlesVelocity = [];
  particlesPhase = []; // 各パーティクルの動きの位相
  mousePosition = new THREE.Vector3(0, 0, 0);

  constructor(initialPositions) {
    for (let i = 0; i < initialPositions.length; i++) {
      const sphereSize = 10 + (Math.random() - 0.5) * 10;
      const geometry = new THREE.SphereGeometry(
        sphereSize,
        32,
        32
      );

      // 色のバリエーション用のオフセット
      const colorOffset = (Math.random() - 0.5) * 0.15;

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uColorOffset: { value: colorOffset }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;

          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uColorOffset;

          varying vec3 vNormal;
          varying vec3 vViewDir;

          void main() {
            float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), 1.5);

            // 色のバリエーション: ベースカラーにオフセットを加える
            vec3 baseColor = vec3(0.6 + uColorOffset, 0.45 + uColorOffset * 0.5, 0.38 + uColorOffset * 0.3);

            // シャボン玉: 縁が濃く、中心が透明
            vec3 finalColor = baseColor + vec3(0.2) * fresnel;

            // 中心は透明、縁は不透明
            float alpha = fresnel * 0.7;

            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = initialPositions[i].x;
      mesh.position.y = initialPositions[i].y;
      mesh.position.z = initialPositions[i].z;

      // ランダムな位相（ゆらゆらの同期を防ぐ）
      this.particlesPhase.push(Math.random() * Math.PI * 2);

      this.particles.push(mesh);
      this.group.add(mesh);
    }
  }

  setMousePosition = (x, y, z) => {
    this.mousePosition.set(x, y, z);
  };

  update = (areaSizes, delta, elapsedTime) => {
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];

      // 領域外に出たものは下に戻す
      if (particle.position.y > areaSizes.height) {
        particle.position.x = Math.random() * areaSizes.width;
        particle.position.y = -1 * areaSizes.height;
        particle.position.z = Math.random() * areaSizes.width;
        this.particlesVelocity[i] = new THREE.Vector3(0, 1.5 + Math.random() * 2, 0);
      }

      // 上昇
      particle.position.y += this.particlesVelocity[i].y * delta * 60;

      // ゆらゆら動き（横揺れ）
      const phase = this.particlesPhase[i];
      const swayX = Math.sin(elapsedTime * 0.5 + phase) * 0.3;
      const swayZ = Math.cos(elapsedTime * 0.3 + phase * 1.5) * 0.3;
      particle.position.x += swayX * delta * 60;
      particle.position.z += swayZ * delta * 60;

      // ゆっくり回転
      particle.rotation.x += delta * 0.1;
      particle.rotation.y += delta * 0.15;

      // マウスインタラクション（マウスから離れる）
      const toMouse = new THREE.Vector3().subVectors(particle.position, this.mousePosition);
      const distance = toMouse.length();
      const repelRadius = 200;
      if (distance < repelRadius && distance > 0) {
        const repelForce = (1 - distance / repelRadius) * 2;
        toMouse.normalize().multiplyScalar(repelForce * delta * 60);
        particle.position.add(toMouse);
      }

    }
  };

  floatUp = () => {
    for (let i = 0; i < this.particles.length; i++) {
      this.particlesVelocity[i] = new THREE.Vector3(
        0,
        2 + Math.random() * 5,
        0
      );
    }
  };
}
