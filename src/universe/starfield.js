import * as THREE from 'three';

/**
 * NASA-style Deep Space Starfield
 * Uses very sharp, distance-attenuated points
 */
export function createStarfield(scene, count = 25000) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  // NASA uses yellowish, bluish, and white stars
  const starColors = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xffffee),
    new THREE.Color(0xeeeeff),
    new THREE.Color(0xffffcc),
  ];

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 1200 + Math.random() * 800;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const c = starColors[Math.floor(Math.random() * starColors.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.6,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true, // This is key for 3D depth
    alphaTest: 0.5,
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return stars;
}
