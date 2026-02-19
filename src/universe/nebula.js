import * as THREE from 'three';

/**
 * Creates a cinematic deep-space nebula
 * NASA style: Very subtle, not 'purple clouds'
 */
export function createNebula(scene) {
    const group = new THREE.Group();

    // Fine dust clouds (High-count, small points)
    const colors = [0x112244, 0x221133, 0x001122];
    for (let i = 0; i < 3; i++) {
        const geo = new THREE.BufferGeometry();
        const count = 4000;
        const pos = new Float32Array(count * 3);

        for (let j = 0; j < count; j++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 800 + Math.random() * 400;
            pos[j * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[j * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pos[j * 3 + 2] = r * Math.cos(phi);
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const mat = new THREE.PointsMaterial({
            color: colors[i],
            size: 2.0,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        group.add(new THREE.Points(geo, mat));
    }

    scene.add(group);
    return group;
}
