import * as THREE from 'three';

/**
 * NASA Eyes Style Sun
 * Featuring high-res solar granules and a cinematic cinematic glow
 */
export function createSun(scene) {
    const group = new THREE.Group();
    const loader = new THREE.TextureLoader();

    // 1. High-Res Solar Surface (2K)
    const sunTexture = loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/lava/lavatile.jpg');
    sunTexture.repeat.set(2, 2);
    sunTexture.wrapS = sunTexture.wrapT = THREE.RepeatWrapping;

    const coreGeo = new THREE.SphereGeometry(4, 128, 128); // Ultra smooth
    const coreMat = new THREE.MeshBasicMaterial({
        map: sunTexture,
        color: 0xffcc33,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // 2. Cinematic Multi-Layered Glow (NASA Eyes Style)
    const glowLayers = [];

    // Inner vibrant glow
    const innerGlowGeo = new THREE.SphereGeometry(4.2, 64, 64);
    const innerGlowMat = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.6,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
    });
    const innerGlow = new THREE.Mesh(innerGlowGeo, innerGlowMat);
    group.add(innerGlow);
    glowLayers.push(innerGlow);

    // Mid atmosphere
    const midGlowGeo = new THREE.SphereGeometry(6.5, 64, 64);
    const midGlowMat = new THREE.MeshBasicMaterial({
        color: 0xff6600,
        transparent: true,
        opacity: 0.25,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
    });
    const midGlow = new THREE.Mesh(midGlowGeo, midGlowMat);
    group.add(midGlow);
    glowLayers.push(midGlow);

    // Outer hazy lens-flare style
    const outerHazeGeo = new THREE.SphereGeometry(22, 64, 64);
    const outerHazeMat = new THREE.MeshBasicMaterial({
        color: 0xff4400,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
    });
    const outerHaze = new THREE.Mesh(outerHazeGeo, outerHazeMat);
    group.add(outerHaze);
    glowLayers.push(outerHaze);

    // 3. Ultra-Bright Sunlight (NASA Standard)
    const sunLight = new THREE.PointLight(0xfff9e0, 45, 2500); // Extremely bright for distance visibility
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.bias = -0.0001;
    group.add(sunLight);

    // 4. Fill-light for Dark Sides (Brightness Fix)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // Strong enough to see planet textures in shadow
    scene.add(ambientLight);

    scene.add(group);

    return {
        group,
        core,
        update(time) {
            // Boiling animation (Texture scroll)
            sunTexture.offset.x += 0.0006;
            sunTexture.offset.y += 0.0004 * Math.sin(time * 0.2);

            // Dynamic pulse
            glowLayers[0].scale.setScalar(1 + Math.sin(time * 0.8) * 0.02);
            glowLayers[1].scale.setScalar(1 + Math.cos(time * 0.5) * 0.04);
            glowLayers[2].scale.setScalar(1 + Math.sin(time * 0.3) * 0.01);
        }
    };
}
