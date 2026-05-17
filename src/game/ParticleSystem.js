import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.maxParticles = 100;

        const geometry = new THREE.SphereGeometry(0.05, 8, 8);
        this.material = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
        this.mesh = new THREE.InstancedMesh(geometry, this.material, this.maxParticles);
        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(this.mesh);

        this.particleData = [];
        for (let i = 0; i < this.maxParticles; i++) {
            this.particleData.push({
                active: false,
                life: 0,
                velocity: new THREE.Vector3()
            });
        }

        this.dummy = new THREE.Object3D();
    }

    emit(position, color = 0x00ff88, count = 10) {
        this.material.color.setHex(color);
        let emitted = 0;
        for (let i = 0; i < this.maxParticles && emitted < count; i++) {
            if (!this.particleData[i].active) {
                const p = this.particleData[i];
                p.active = true;
                p.life = 1.0;
                p.velocity.set(
                    (Math.random() - 0.5) * 0.1,
                    Math.random() * 0.2,
                    (Math.random() - 0.5) * 0.1
                );

                this.dummy.position.copy(position);
                this.dummy.updateMatrix();
                this.mesh.setMatrixAt(i, this.dummy.matrix);

                emitted++;
            }
        }
    }

    update() {
        for (let i = 0; i < this.maxParticles; i++) {
            const p = this.particleData[i];
            if (p.active) {
                p.life -= 0.02;
                if (p.life <= 0) {
                    p.active = false;
                    this.dummy.position.set(0, -100, 0); // Hide
                } else {
                    this.mesh.getMatrixAt(i, this.dummy.matrix);
                    this.dummy.matrix.decompose(this.dummy.position, this.dummy.quaternion, this.dummy.scale);
                    this.dummy.position.add(p.velocity);
                    p.velocity.y -= 0.005; // Gravity
                }
                this.dummy.updateMatrix();
                this.mesh.setMatrixAt(i, this.dummy.matrix);
            }
        }
        this.mesh.instanceMatrix.needsUpdate = true;
    }
}
