import * as THREE from 'three';

export class Camera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.offset = new THREE.Vector3(0, 5, 8);
        this.camera.position.copy(this.offset);
        this.camera.lookAt(0, 0, 0);

        this.targetPosition = new THREE.Vector3();
        this.isIntro = false;
        this.introTimer = 0;
        this.introTarget = new THREE.Vector3();
    }

    startIntro(targetPosition) {
        this.isIntro = true;
        this.introTimer = 0;
        this.introTarget.copy(targetPosition);
        this.camera.position.set(targetPosition.x, targetPosition.y + 10, targetPosition.z - 15);
    }

    update(ballPosition) {
        if (this.isIntro) {
            this.introTimer += 0.016;
            const introPos = new THREE.Vector3(
                this.introTarget.x + Math.sin(this.introTimer) * 10,
                this.introTarget.y + 5,
                this.introTarget.z + Math.cos(this.introTimer) * 10
            );
            this.camera.position.lerp(introPos, 0.05);
            this.camera.lookAt(this.introTarget);

            if (this.introTimer > 2) {
                this.isIntro = false;
            }
            return;
        }

        this.targetPosition.copy(ballPosition).add(this.offset);

        // Sanftes Lerp
        this.camera.position.lerp(this.targetPosition, 0.1);
        this.camera.lookAt(ballPosition);
    }
}
