import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────────────────────
// High-Resolution 2K NASA Maps (SolarTextures CDN)
// ─────────────────────────────────────────────────────────────────────────────
const CDN_URL = 'https://solartextures.b-cdn.net/';
const THREE_URL = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/';

const TEXTURE_URLS = {
    mercury: CDN_URL + '2k_mercury.jpg',
    venus: CDN_URL + '2k_venus_atmosphere.jpg',
    earth: {
        map: THREE_URL + 'earth_atmos_2048.jpg',
        specular: THREE_URL + 'earth_specular_2048.jpg',
        normal: THREE_URL + 'earth_normal_2048.jpg',
        clouds: THREE_URL + 'earth_clouds_1024.png'
    },
    mars: CDN_URL + '2k_mars.jpg',
    jupiter: CDN_URL + '2k_jupiter.jpg',
    saturn: {
        map: CDN_URL + '2k_saturn.jpg',
        ring: THREE_URL + 'saturn_ring_alpha.png'
    },
    uranus: CDN_URL + '2k_uranus.jpg',
    neptune: CDN_URL + '2k_neptune.jpg',
};

const loader = new THREE.TextureLoader();

const PLANET_DATA = [
    { name: 'Mercury', radius: 0.55, distance: 18, speed: 4.7, tilt: 0.03, rotation: 0.004, type: 'mercury', color: '#9e9e9e', roughness: 0.9 },
    { name: 'Venus', radius: 0.95, distance: 26, speed: 3.5, tilt: 177, rotation: -0.002, type: 'venus', color: '#eab308', roughness: 0.4 },
    { name: 'Earth', radius: 1.0, distance: 36, speed: 2.9, tilt: 23.5, rotation: 0.01, type: 'earth', hasClouds: true, hasSatellites: true, color: '#3b82f6', roughness: 0.5 },
    { name: 'Mars', radius: 0.7, distance: 48, speed: 2.4, tilt: 25, rotation: 0.01, type: 'mars', color: '#f97316', roughness: 0.8 },
    { name: 'Jupiter', radius: 2.8, distance: 75, speed: 1.3, tilt: 3, rotation: 0.02, type: 'jupiter', color: '#d97706', roughness: 0.8 },
    { name: 'Saturn', radius: 2.3, distance: 105, speed: 0.97, tilt: 26, rotation: 0.018, type: 'saturn', hasRings: true, color: '#fcd34d', roughness: 0.8 },
    { name: 'Uranus', radius: 1.6, distance: 135, speed: 0.68, tilt: 97, rotation: 0.015, type: 'uranus', color: '#67e8f9', roughness: 0.8 },
    { name: 'Neptune', radius: 1.5, distance: 165, speed: 0.54, tilt: 28, rotation: 0.015, type: 'neptune', color: '#3b82f6', roughness: 0.8 },
];

export function createPlanets(scene) {
    const planets = [];

    for (const data of PLANET_DATA) {
        const planetGroup = new THREE.Group();

        // 1. High-Res Material with Emissive Glow (Visibility fix)
        const matParams = {
            roughness: data.roughness || 0.8,
            metalness: 0.1,
            // Small emissive factor so planets pop in the distance
            emissive: new THREE.Color(data.color).multiplyScalar(0.06),
            emissiveIntensity: 0.8,
        };

        const config = TEXTURE_URLS[data.type];
        if (data.type === 'earth') {
            matParams.map = loader.load(config.map);
            matParams.normalMap = loader.load(config.normal);
            matParams.specularMap = loader.load(config.specular);
        } else if (config?.map) {
            matParams.map = loader.load(config.map);
        } else if (typeof config === 'string') {
            matParams.map = loader.load(config);
        }

        const geo = new THREE.SphereGeometry(data.radius, 128, 128); // Realistically smooth
        const mat = new THREE.MeshStandardMaterial(matParams);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.rotation.z = THREE.MathUtils.degToRad(data.tilt);
        planetGroup.add(mesh);

        // 2. High-Density Atmosphere Glow
        const glowGeo = new THREE.SphereGeometry(data.radius * 1.03, 64, 64);
        const glowMat = new THREE.MeshBasicMaterial({
            color: data.color,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
        });
        planetGroup.add(new THREE.Mesh(glowGeo, glowMat));

        // 3. Clouds (Earth 2K)
        let clouds = null;
        if (data.hasClouds) {
            const cloudGeo = new THREE.SphereGeometry(data.radius * 1.02, 64, 64);
            const cloudMat = new THREE.MeshStandardMaterial({
                map: loader.load(TEXTURE_URLS.earth.clouds),
                transparent: true,
                opacity: 0.9,
                depthWrite: false,
            });
            clouds = new THREE.Mesh(cloudGeo, cloudMat);
            planetGroup.add(clouds);
        }

        // 4. HD Saturn Rings
        if (data.hasRings) {
            const ringGeo = new THREE.RingGeometry(data.radius * 1.4, data.radius * 2.6, 128);
            const pos = ringGeo.attributes.position;
            const v3 = new THREE.Vector3();
            for (let i = 0; i < pos.count; i++) {
                v3.fromBufferAttribute(pos, i);
                ringGeo.attributes.uv.setXY(i, (v3.length() - data.radius * 1.4) / (data.radius * 1.2), 0);
            }
            const ringMat = new THREE.MeshStandardMaterial({
                map: loader.load(TEXTURE_URLS.saturn.ring),
                transparent: true,
                side: THREE.DoubleSide,
                opacity: 0.95,
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / 2;
            planetGroup.add(ring);
        }

        // 5. NASA Eyes Orbit Pathways
        const orbitColor = new THREE.Color(data.color).multiplyScalar(0.8);
        const orbitPoints = [];
        for (let i = 0; i <= 256; i++) {
            const angle = (i / 256) * Math.PI * 2;
            orbitPoints.push(new THREE.Vector3(Math.cos(angle) * data.distance, 0, Math.sin(angle) * data.distance));
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
        const orbitMat = new THREE.LineBasicMaterial({ color: orbitColor, transparent: true, opacity: 0.6 });
        const orbitLine = new THREE.Line(orbitGeo, orbitMat);
        scene.add(orbitLine);

        scene.add(planetGroup);
        planets.push({ group: planetGroup, mesh, clouds, data, angle: Math.random() * Math.PI * 2 });
    }

    return planets;
}

export function updatePlanets(planets, time, speedMultiplier) {
    for (const p of planets) {
        p.angle += p.data.speed * 0.0007 * speedMultiplier;
        p.group.position.set(Math.cos(p.angle) * p.data.distance, 0, Math.sin(p.angle) * p.data.distance);
        p.mesh.rotation.y += p.data.rotation * speedMultiplier;
        if (p.clouds) p.clouds.rotation.y += p.data.rotation * 1.12 * speedMultiplier;
    }
}
