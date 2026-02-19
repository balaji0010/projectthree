import * as THREE from 'three';
import './style.css';
import { createStarfield } from './universe/starfield.js';
import { createSun } from './universe/sun.js';
import { createPlanets, updatePlanets } from './universe/planets.js';
import { createAsteroidBelt } from './universe/asteroidBelt.js';
import { createNebula } from './universe/nebula.js';
import { setupControls } from './universe/controls.js';

// ── Renderer Setup ────────────────────────────────────────────────────────────
const canvas = document.getElementById('universe-canvas');
const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

// Shadow & Tone Mapping (Crucial for Realism)
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 2.5; // High exposure for 'Bala' standard brightness

// ── Scene & Camera ────────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000005, 0.00001); // Minimal depth haze

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.position.set(20, 60, 140);
camera.lookAt(0, 0, 0);

// ── Build Universe ─────────────────────────────────────────────────────────────
createStarfield(scene, 15000); // More stars
createNebula(scene);
const sun = createSun(scene);
const planets = createPlanets(scene);
const asteroidBelt = createAsteroidBelt(scene);
const controls = setupControls(camera, canvas);

// ── Raycaster & UI Logic ───────────────────────────────────────────────────────
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const tooltip = document.getElementById('tooltip');
const planetInfo = document.getElementById('planet-info');
const planetNameEl = document.getElementById('planet-name');
const planetDetailsEl = document.getElementById('planet-details');

let hoveredPlanet = null;
let focusedPlanet = null;
let isFocusing = false;

const planetMeshes = planets.map(p => p.mesh);

function onMouseMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    tooltip.style.left = `${e.clientX + 16}px`;
    tooltip.style.top = `${e.clientY - 10}px`;
}

function onMouseClick(e) {
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(planetMeshes);
    if (hits.length > 0) {
        const idx = planetMeshes.indexOf(hits[0].object);
        if (idx !== -1) {
            focusedPlanet = planets[idx];
            isFocusing = true;
            showPlanetInfo(planets[idx]);
        }
    } else {
        hidePlanetInfo();
        focusedPlanet = null;
        isFocusing = false;
    }
}

function showPlanetInfo(planet) {
    planetNameEl.textContent = planet.data.name;
    let moonList = '';
    if (planet.data.moons.length > 0) {
        moonList = '<div class="moon-header">MOONS</div>';
        moonList += planet.data.moons.map(m => `<div class="moon-item">• ${m.name || 'Unnamed Moon'}</div>`).join('');
    }
    planetDetailsEl.innerHTML = planet.data.details.replace(/\n/g, '<br>') + moonList;
    planetInfo.classList.remove('hidden');
}

function hidePlanetInfo() {
    planetInfo.classList.add('hidden');
}

window.addEventListener('mousemove', onMouseMove);
window.addEventListener('click', onMouseClick);

// ── UI Controls ────────────────────────────────────────────────────────────────
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

let speedMultiplier = 1.0;
let paused = false;

speedSlider.addEventListener('input', () => {
    speedMultiplier = parseFloat(speedSlider.value);
    speedValue.textContent = `${speedMultiplier.toFixed(1)}x`;
});

pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
    controls.autoRotate = !paused;
});

resetBtn.addEventListener('click', () => {
    isFocusing = false;
    focusedPlanet = null;
    hidePlanetInfo();
    controls.target.set(0, 0, 0);
    camera.position.set(20, 60, 140);
    controls.update();
});

// ── Resize ─────────────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ── NASA HUD Logic ────────────────────────────────────────────────────────────
function updateHUD() {
    const liveIndicator = document.createElement('div');
    liveIndicator.id = 'live-indicator';
    liveIndicator.innerHTML = '<span class="dot"></span> LIVE';
    document.body.appendChild(liveIndicator);

    const timeIndicator = document.createElement('div');
    timeIndicator.id = 'time-indicator';
    document.body.appendChild(timeIndicator);

    setInterval(() => {
        const d = new Date();
        timeIndicator.textContent = d.toUTCString().replace('GMT', 'UTC');
    }, 1000);
}
updateHUD();

// ── Animation Loop ─────────────────────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Hover detection
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(planetMeshes);
    if (hits.length > 0) {
        const idx = planetMeshes.indexOf(hits[0].object);
        if (idx !== -1 && hoveredPlanet !== planets[idx]) {
            hoveredPlanet = planets[idx];
            tooltip.textContent = planets[idx].data.name.toUpperCase();
            tooltip.classList.remove('hidden');
            canvas.style.cursor = 'pointer';
        }
    } else {
        hoveredPlanet = null;
        tooltip.classList.add('hidden');
        canvas.style.cursor = 'default';
    }

    if (!paused) {
        sun.update(elapsed);
        updatePlanets(planets, elapsed, speedMultiplier);
        asteroidBelt.update(speedMultiplier);
    }

    // Smooth Camera Focus (Fly-to feel)
    if (isFocusing && focusedPlanet) {
        const targetPos = focusedPlanet.group.position.clone();
        controls.target.lerp(targetPos, 0.1);

        const distFactor = focusedPlanet.data.radius * 5 + 12;
        const dir = new THREE.Vector3().subVectors(camera.position, targetPos).normalize();
        const idealPos = targetPos.clone().add(dir.multiplyScalar(distFactor));
        camera.position.lerp(idealPos, 0.08);
    }

    controls.update();
    renderer.render(scene, camera);
}

animate();
