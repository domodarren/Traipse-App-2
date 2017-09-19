// our own light geolocation wrapper service - done mostly so
// that we can do things for testing (like fake locations etc)
import { Platform } from 'ionic-angular';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Subject } from 'rxjs/Subject';
import 'rxjs/add/operator/toPromise';

@Injectable()
export class TraipseGeo {
    testStartCoords: Object = {
            staunton: { lat: 38.156981, lng: -79.056817 },
            suffolk: { lat: 36.731993, lng: -76.5818496 },
            abingdon: { lat: 36.7085557, lng: -82.0037734 },
            winchester: { lat: 39.185183, lng: -78.165199}
    };
    whichTest: string = 'staunton';

    lastLat: number;
    lastLng: number;
    lastAccuracy: number;

    positionWatcher: Subject<Geoposition> = new Subject();

    constructor(
        @Inject(EnvVariables) public envVariables, 
        platform: Platform,
        private geolocation: Geolocation,
    ) {
        this.startMonitoring();
    }

    private startMonitoring() {
        this.geolocation.watchPosition({enableHighAccuracy: true}).subscribe(resp => {
            //console.log('positionWatcher',resp);
            this.lastLat = resp.coords.latitude;
            this.lastLng = resp.coords.longitude;
            this.lastAccuracy = resp.coords.accuracy;

            this.positionWatcher.next(resp);
        });
    };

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

    // returns the last location seen by the position watcher, or a fake location thing
    getPosition() {
        if(this.whichTest == null) {
            let that = this;
            return new Promise((resolve,reject) => {
                function testAndReturn() {
                    if(!that.lastLat) {
                        setTimeout(testAndReturn, 100);
                    } else {
                        let response = {
                            coords: {
                                latitude: that.lastLat,
                                longitude: that.lastLng,
                                accuracy: that.lastAccuracy
                            }
                        };
                        resolve(response);
                    }
                }
                testAndReturn();
            });
        } else {
            let response = {
                coords: {
                    latitude: this.testStartCoords[this.whichTest].lat,
                    longitude: this.testStartCoords[this.whichTest].lng,
                    accuracy: 5000
                }
            };
            return Promise.resolve(response);
        }
    }

    watchPosition() {
        if(this.whichTest == null) {
            return this.positionWatcher.asObservable();
        } else {
            let emitter: BehaviorSubject<any> = new BehaviorSubject(null);
            let response = {
                coords: {
                    latitude: this.testStartCoords[this.whichTest].lat,
                    longitude: this.testStartCoords[this.whichTest].lng,
                    accuracy: 5000
                }
            };
            emitter.next(response);
            return emitter.asObservable();
        }
    }

}
