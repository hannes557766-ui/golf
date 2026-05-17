import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];

        // Reuse geometry and material
        this.geometry = new THREE.SphereGeometry(0.05, 8, 8);
    }

    createExplosion(position, color = 0x00ff88, count = 20) {
        // Create material per explosion if colors differ, or reuse if same
        const material = new THREE.MeshBasicMaterial({ color: color });

        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(this.geometry, material);
            mesh.position.copy(position);

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                (Math.random()) * 0.2,
                (Math.random() - 0.5) * 0.2
            );

            this.scene.add(mesh);
            this.particles.push({
                mesh,
                material, // Keep reference to dispose later
                velocity,
                life: 1.0,
                decay: 0.02 + Math.random() * 0.02
            });
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.add(p.velocity);
            p.velocity.y -= 0.005; // Gravity
            p.life -= p.decay;
            p.mesh.scale.setScalar(p.life);

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                // We should only dispose material if it's the last particle using it
                // For simplicity in this small game, we dispose when particle dies
                // but in a real system we'd pool materials.
                // Since we create one material per explosion, we should dispose it once.
                // Actually, let's optimize: check if any other particle uses this material
                const stillUsed = this.particles.some((other, idx) => idx !== i && other.material === p.material);
                if (!stillUsed) {
                    p.material.dispose();
                }

                this.particles.splice(i, 1);
            }
        }
    }

    dispose() {
        this.geometry.dispose();
        this.particles.forEach(p => {
            this.scene.remove(p.mesh);
            p.material.dispose();
        });
        this.particles = [];
    }
}
