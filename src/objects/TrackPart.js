import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class TrackPart {
    constructor(scene, world, position, size, color = 0x00ff00) {
        this.scene = scene;
        this.world = world;

        const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
        const material = new THREE.MeshPhongMaterial({ color: color });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(position.x, position.y, position.z);
        this.mesh.receiveShadow = true;
        this.scene.add(this.mesh);

        const shape = new CANNON.Box(new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2));
        this.body = new CANNON.Body({
            mass: 0, // Static
            shape: shape
        });
        this.body.position.set(position.x, position.y, position.z);
        this.world.addBody(this.body);
    }
}
