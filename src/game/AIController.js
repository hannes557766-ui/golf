import * as THREE from 'three';

export class AIController {
    constructor() {
        this.difficulties = {
            'EASY': { variance: 0.4, powerError: 0.3 },
            'MEDIUM': { variance: 0.15, powerError: 0.1 },
            'HARD': { variance: 0.02, powerError: 0.05 }
        };
    }

    calculateShot(ballPos, holePos, difficulty = 'MEDIUM') {
        const config = this.difficulties[difficulty] || this.difficulties['MEDIUM'];

        // Direction to hole
        const dir = new THREE.Vector3().subVectors(holePos, ballPos);
        const distance = dir.length();
        dir.normalize();

        // Add variance to direction
        const angleOffset = (Math.random() - 0.5) * config.variance * Math.PI;
        const cos = Math.cos(angleOffset);
        const sin = Math.sin(angleOffset);

        const shotX = dir.x * cos - dir.z * sin;
        const shotZ = dir.x * sin + dir.z * cos;

        const shotDir = new THREE.Vector3(shotX, 0, shotZ).normalize();

        // Calculate power
        // We need to scale power based on distance.
        // In this game, power is usually between 2 and 15 depending on drag.
        // Let's assume a linear-ish scale for now.
        let power = distance * 1.5;
        power = Math.min(Math.max(power, 1), 15);

        // Add power error
        power *= (1 + (Math.random() - 0.5) * config.powerError);

        return shotDir.multiplyScalar(power);
    }
}
