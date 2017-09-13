// our own light geolocation wrapper service - done mostly so
// that we can do things for testing (like fake locations etc)
import { Geolocation } from '@ionic-native/geolocation';
import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class TraipseGeo {
    testStartCoords: Object = {
            staunton: { lat: 38.156981, lng: -79.056817 },
            suffolk: { lat: 36.731993, lng: -76.5818496 },
            abingdon: { lat: 36.7085557, lng: -82.0037734 },
            winchester: { lat: 39.185183, lng: -78.165199}
    };
    whichTest: string = null;

    constructor(
        @Inject(EnvVariables) public envVariables, 
        private geolocation: Geolocation
    ) {
    }

    setTestLocation(whichTest: string) {
        if(this.testStartCoords[whichTest]) {
            this.whichTest = whichTest;
        }
        if(whichTest == null) {
            this.whichTest = null;
        }
    }

    getTestLocations(): Array<string> {
        return Object.keys(this.testStartCoords);
    }

    // either returns a promise that's actually waiting for a location, or does the
    // fake location thing
    getPosition() {
        if(this.whichTest == null) {
            return this.geolocation.getCurrentPosition();
        } else {
            let response = {
                coords: {
                    latitude: this.testStartCoords[this.whichTest].lat,
                    longitude: this.testStartCoords[this.whichTest].lng
                }
            };
            return Promise.resolve(response);
        }
    }
    watchPosition() {
        if(this.whichTest == null) {
            return this.geolocation.watchPosition();
        } else {
            let emitter: BehaviorSubject<Object> = new BehaviorSubject(null);
            let response = {
                coords: {
                    latitude: this.testStartCoords[this.whichTest].lat,
                    longitude: this.testStartCoords[this.whichTest].lng
                }
            };
            emitter.next(response);
            return emitter.asObservable();
        }
    }

}
