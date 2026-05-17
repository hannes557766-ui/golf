import * as CANNON from 'cannon-es';

export class Physics {
    constructor() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.broadphase = new CANNON.NaiveBroadphase();
        this.world.solver.iterations = 10;

        // Materialien
        this.ballMaterial = new CANNON.Material('ball');
        this.groundMaterial = new CANNON.Material('ground');

        const contactMaterial = new CANNON.ContactMaterial(
            this.ballMaterial,
            this.groundMaterial,
            {
                friction: 0.1,
                restitution: 0.7,
                contactEquationStiffness: 1e7,
                contactEquationRelaxation: 3
            }
        );

        this.world.addContactMaterial(contactMaterial);
    }

    update(deltaTime) {
        // Fixed time step for stability
        this.world.step(1 / 60, deltaTime, 10);
    }
}
