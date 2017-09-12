import { Injectable, Inject } from '@angular/core';
import { HttpModule, Http } from '@angular/http';
import 'rxjs/add/operator/toPromise';

//import * as LocalForage from 'localforage';
declare var require: Function;
const lf: any = require('localforage');

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseData {
    areas: Object = null;
    areaBlobs: Object = null;
    areasLocalized: boolean = false;

    lat: number = -9999;
    lng: number = -9999;

    currentArea: Object = null; //this is used several views, so store it centrally where we can all agree

    constructor(@Inject(EnvVariables) public envVariables, private http: Http) {
        lf.config({
            name: 'traipse-data'
        });
    }

    setCurrentArea(areaId: number): void {
        if(!this.areas || !this.areas['all']) return;

        for(let i=0; i<this.areas['all'].length; i++) {
            if(this.areas['all'][i].id == areaId) {
                this.currentArea = this.areas['all'][i];
                break;
            }
        }
    }
    
    getCurrentArea(): Object {
        return this.currentArea;
    }

    setCoords(lat: number, lng: number): void {
        this.lat = lat;
        this.lng = lng;
    }

    getToursForArea(areaId: number): Promise<Object[]> {
        if(!this.areaBlobs || !this.areaBlobs['areaId']) {
            return this.getArea(areaId).then(data => data['tours'] as Object);
        }
        return Promise.resolve(this.areaBlobs[areaId]['tours']);
    }

    getLocationsForArea(areaId: number): Promise<Object[]> {
        if(!this.areaBlobs || !this.areaBlobs['areaId']) {
            return this.getArea(areaId).then(data => data['locations'] as Object);
        }
        return Promise.resolve(this.areaBlobs[areaId]['locations']);
    }

    getArea(id: number): Promise<Object> {
        return this.getAreas().then(data => {
            if(!this.areaBlobs[id]) {
                return this.getBlobForArea(id)
                .then(data => data as Object);
            } else {
                return Promise.resolve(this.areaBlobs[id]);
            }
        });
    }

    getAreas(force: boolean = false): Promise<Object> {
        if(!this.areas || force) {
            if(this.lat != -9999 && this.lng != -9999) {
                return this.getAreaList(this.lat, this.lng);
            } else {
                return this.getAreaList();
            }
        } else {
            return Promise.resolve(this.areas);
        }
    }

    private getAreaList(lat?: number, lng?: number): Promise<Object> {
        let areasUrl = this.envVariables.apiEndpoint + '/api/v2/methods/areas';
        if(lat && lng) {
            areasUrl = areasUrl + '?lat='+lat+'&lng='+lng;
        }

        return this.http.get(areasUrl)
        .toPromise()
        .then(response => {
            let json = response.json();
            this.areas = json['areas'];
            lf.setItem('cached_areas', this.areas);
            return json['areas'] as Object;
        })
        .catch(this.handleError);
    }

    // gets data and sticks it in arrays; promise resolves when the 
    // data is done and available
    private getBlobForArea(id: number): Promise<Object> {
        let path = this.findAreaPath(id);
        if(path === null) {
            return Promise.reject('no_such_area');
        }

        let blobUrl = this.envVariables.apiEndpoint + path;

        return this.http.get(blobUrl)
        .toPromise()
        .then(response => {
            this.areaBlobs['id'] = response['traipseData'];
            lf.setItem('cached_areaBlobs', this.areaBlobs);
            return response['traipseData'];
        })
        .catch(this.handleError);
    }

    private findAreaPath(id: number): string {
        if(!this.areas) return null;

        for(let area of this.areas['all']) {
            if(area.id == id) {
                return area.path;
            }
        }
        return null;
    }

    // generic error handler for promises
    private handleError(error: any): Promise<any> {
        console.error('-->TraipseData caught an error:', error);
        return Promise.reject(error.message || error);
    }
}
