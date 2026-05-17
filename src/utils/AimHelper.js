import * as THREE from 'three';

export class AimHelper {
    constructor(scene) {
        this.scene = scene;
        const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
        const material = new THREE.LineBasicMaterial({ color: 0xffff00 });
        this.line = new THREE.Line(geometry, material);
        this.line.visible = false;
        this.scene.add(this.line);
    }

    update(ballPosition, dragStart, dragCurrent) {
        if (!dragStart || !dragCurrent) {
            this.line.visible = false;
            return;
        }

        this.line.visible = true;
        this.line.position.copy(ballPosition);

        const direction = new THREE.Vector3(
            dragStart.x - dragCurrent.x,
            0,
            dragStart.y - dragCurrent.y
        ).multiplyScalar(0.01);

        const target = new THREE.Vector3().copy(ballPosition).add(direction);
        this.line.lookAt(target);
        this.line.scale.z = direction.length() * 10;
    }

    hide() {
        this.line.visible = false;
    }
}
