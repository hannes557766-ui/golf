import { TrackPart } from './TrackPart.js';

export class TrackManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.parts = [];
        this.createSimpleTrack();
    }

    createSimpleTrack() {
        // Start platform
        this.parts.push(new TrackPart(this.scene, this.world, { x: 0, y: 0, z: 0 }, { x: 5, y: 0.5, z: 5 }));

        // Straight part
        this.parts.push(new TrackPart(this.scene, this.world, { x: 0, y: 0, z: 10 }, { x: 3, y: 0.5, z: 15 }));

        // Goal platform
        this.parts.push(new TrackPart(this.scene, this.world, { x: 0, y: 0, z: 20 }, { x: 5, y: 0.5, z: 5 }, 0xff0000));
    }
}
