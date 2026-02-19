import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Sets up OrbitControls with nice defaults
 */
export function setupControls(camera, canvas) {
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1; // Increased for more reactivity
    controls.minDistance = 8;
    controls.maxDistance = 600; // Increased to allow seeing whole system
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.1;
    controls.enablePan = true;
    controls.panSpeed = 1.0;
    controls.zoomSpeed = 1.2; // Optimized for touchpad/mousewheel
    controls.rotateSpeed = 0.8;
    return controls;
}
