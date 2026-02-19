import * as THREE from 'three';

/**
 * Realistic Asteroid Belt using InstancedMesh
 * NASA style: Tiny, irregular rock distribution
 */
export function createAsteroidBelt(scene, count = 1500) {
    // Use a slightly irregular geometry for 'realistic' rocks
    const geo = new THREE.IcosahedronGeometry(0.1, 0);
    const mat = new THREE.MeshStandardMaterial({
        color: 0x888888,
        roughness: 0.9,
        metalness: 0.1,
    });

    const mesh = new THREE.InstancedMesh(geo, mat, count);
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Euler();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();

    const asteroids = [];

    for (let i = 0; i < count; i++) {
        // Distribute between Mars and Jupiter (approx 45-55 distance)
        const r = 45 + Math.random() * 10;
        const angle = Math.random() * Math.PI * 2;

        position.set(Math.cos(angle) * r, (Math.random() - 0.5) * 2, Math.sin(angle) * r);
        rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        quaternion.setFromEuler(rotation);

        const s = 0.5 + Math.random() * 1.5;
        scale.set(s, s, s);

        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(i, matrix);

        asteroids.push({
            angle,
            r,
            speed: 0.0005 + Math.random() * 0.001,
            y: position.y,
        });
    }

    scene.add(mesh);

    return {
        mesh,
        update(speedMultiplier) {
            for (let i = 0; i < count; i++) {
                const a = asteroids[i];
                a.angle += a.speed * speedMultiplier;

                position.set(Math.cos(a.angle) * a.r, a.y, Math.sin(a.angle) * a.r);
                // Reuse other matrix components for performance or just rebuild
                matrix.compose(position, quaternion, scale);
                mesh.setMatrixAt(i, matrix);
            }
            mesh.instanceMatrix.needsUpdate = true;
        }
    };
}
