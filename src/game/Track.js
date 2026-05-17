import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Track {
    constructor(scene, world, groundMaterial) {
        this.scene = scene;
        this.world = world;
        this.groundMaterial = groundMaterial;
        this.parts = [];
        this.holePosition = new THREE.Vector3();

        // Materials
        this.trackMaterial = new THREE.MeshStandardMaterial({
            color: 0x00ff88,
            roughness: 0.7,
            metalness: 0.2
        });
        this.wallMaterial = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.3,
            metalness: 0.8,
            emissive: 0x00ff88,
            emissiveIntensity: 0.05
        });
    }

    clear() {
        this.parts.forEach(p => {
            this.scene.remove(p.mesh);
            // We don't dispose shared trackMaterial/wallMaterial, but we could dispose specific geometries if they were unique.
            // In addStraight/addRamp we create new BoxGeometry, so we should dispose them.
            p.mesh.geometry.dispose();

            this.world.removeBody(p.body);
            if (p.walls) {
                p.walls.forEach(w => {
                    // Walls are children of the track mesh now, but we still need to remove physics bodies
                    this.world.removeBody(w.body);
                    w.mesh.geometry.dispose();
                });
            }
        });
        this.parts = [];
        // Hole entfernen
        if (this.holeMesh) {
            this.scene.remove(this.holeMesh);
            this.holeMesh.traverse(node => {
                if (node.geometry) node.geometry.dispose();
                if (node.material && !Array.isArray(node.material) && node.material !== this.trackMaterial && node.material !== this.wallMaterial) {
                    node.material.dispose();
                }
            });
            this.holeMesh = null;
        }
    }

    addStraight(x, y, z, width, length, rotation = 0) {
        // Visual
        const geometry = new THREE.BoxGeometry(width, 0.2, length);
        const mesh = new THREE.Mesh(geometry, this.trackMaterial);
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotation;
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        // Physics
        const shape = new CANNON.Box(new CANNON.Vec3(width / 2, 0.1, length / 2));
        const body = new CANNON.Body({
            mass: 0,
            shape: shape,
            material: this.groundMaterial
        });
        body.position.set(x, y, z);
        body.quaternion.setFromEuler(0, rotation, 0);
        this.world.addBody(body);

        const walls = this.addWalls(mesh, width, length);
        this.parts.push({ mesh, body, walls });
    }

    addRamp(x, y, z, width, length, height, rotation = 0) {
        const angle = Math.atan2(height, length);
        const actualLength = Math.sqrt(length * length + height * height);

        // Visual
        const geometry = new THREE.BoxGeometry(width, 0.2, actualLength);
        const mesh = new THREE.Mesh(geometry, this.trackMaterial);

        // Positionierung (Mitte der Rampe)
        mesh.position.set(x, y + height / 2, z);
        mesh.rotation.set(-angle, rotation, 0, 'YXZ');
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        // Physics
        const shape = new CANNON.Box(new CANNON.Vec3(width / 2, 0.1, actualLength / 2));
        const body = new CANNON.Body({
            mass: 0,
            shape: shape,
            material: this.groundMaterial
        });
        body.position.set(x, y + height / 2, z);
        body.quaternion.setFromEuler(-angle, rotation, 0, 'YXZ');
        this.world.addBody(body);

        const walls = this.addWalls(mesh, width, actualLength);
        this.parts.push({ mesh, body, walls });
    }

    addWalls(parentMesh, width, length) {
        const wallHeight = 0.6;
        const wallThickness = 0.15;
        const walls = [];

        const createWall = (offsetX) => {
            const wallGeo = new THREE.BoxGeometry(wallThickness, wallHeight, length);
            const wallMesh = new THREE.Mesh(wallGeo, this.wallMaterial);

            // Position relative to parent
            wallMesh.position.set(offsetX, wallHeight / 2, 0);
            wallMesh.castShadow = true;
            wallMesh.receiveShadow = true;
            parentMesh.add(wallMesh); // Add as child

            // Physics body still needs world coordinates
            const wallShape = new CANNON.Box(new CANNON.Vec3(wallThickness / 2, wallHeight / 2, length / 2));
            const wallBody = new CANNON.Body({ mass: 0, shape: wallShape });

            // Get world position and quaternion from THREE mesh after adding to parent
            parentMesh.updateMatrixWorld();
            const worldPos = new THREE.Vector3();
            const worldQuat = new THREE.Quaternion();
            wallMesh.getWorldPosition(worldPos);
            wallMesh.getWorldQuaternion(worldQuat);

            wallBody.position.set(worldPos.x, worldPos.y, worldPos.z);
            wallBody.quaternion.set(worldQuat.x, worldQuat.y, worldQuat.z, worldQuat.w);
            this.world.addBody(wallBody);

            walls.push({ mesh: wallMesh, body: wallBody });
        };

        createWall(-width / 2 - wallThickness / 2);
        createWall(width / 2 + wallThickness / 2);
        return walls;
    }

    addHole(x, y, z) {
        const holeGroup = new THREE.Group();

        const holeGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.1, 32);
        const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const holeMesh = new THREE.Mesh(holeGeo, holeMat);
        holeMesh.position.set(0, 0.01, 0);
        holeGroup.add(holeMesh);

        const rimGeo = new THREE.RingGeometry(0.25, 0.35, 32);
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0x00ff88,
            side: THREE.DoubleSide,
            emissive: 0x00ff88,
            emissiveIntensity: 0.5
        });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = -Math.PI / 2;
        rim.position.y = 0.02;
        holeGroup.add(rim);

        holeGroup.position.set(x, y, z);
        this.scene.add(holeGroup);
        this.holePosition.set(x, y, z);
        this.holeMesh = holeGroup;
        this.holeRim = rim;
    }

    update(time) {
        if (this.holeRim) {
            const scale = 1 + Math.sin(time * 5) * 0.1;
            this.holeRim.scale.set(scale, scale, 1);
            this.holeRim.material.emissiveIntensity = 0.5 + Math.sin(time * 5) * 0.3;
        }
    }
}
