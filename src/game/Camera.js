import * as THREE from 'three';

export class Camera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.offset = new THREE.Vector3(0, 5, 8);
        this.camera.position.copy(this.offset);
        this.camera.lookAt(0, 0, 0);

        this.targetPosition = new THREE.Vector3();
    }

    update(ballPosition) {
        this.targetPosition.copy(ballPosition).add(this.offset);

        // Sanftes Lerp
        this.camera.position.lerp(this.targetPosition, 0.1);
        this.camera.lookAt(ballPosition);
    }
}
