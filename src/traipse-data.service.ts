import { Injectable, Inject } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/toPromise';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { TraipseGeo } from './traipse-geo.service';

declare var require: Function;
const lf: any = require('localforage');

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseData {
    areas: Object = null;
    areaBlobs: Object = {};
    areasLocalized: boolean = false;

    usedHints: Array<number> = [];
    solvedChallenges: Array<number> = [];

    lat: number = -9999;
    lng: number = -9999;

    currentArea: BehaviorSubject<Object> = new BehaviorSubject(null);
    currentAreaObj: Object = null;

    icons: Object = {
        mbu: "assets/images/icons/MBU_traipse_color.jpg"
    };

    constructor(
        @Inject(EnvVariables) public envVariables, 
        private http: Http,
        private traipseGeo: TraipseGeo
    ) {
        lf.config({
            name: 'traipse-data'
        });

        // initialize stuff from cached data
        lf.getItem('cached_usedHints').then(data => {
            if(data && data.length > 0) {
                console.log('got usedHints',data);
                this.usedHints = data
            }
        });
        lf.getItem('cached_solvedChallenges').then(data => {
            if(data && data.length > 0) {
                console.log('got solvedChallenges',data);
                this.solvedChallenges = data
            }
        });
    }

    // use this to set the area based on UI interaction
    // updates the currentArea Observable, which basically acts
    // as a message bus to inform any interested views about changes to
    // the current area...
    setCurrentArea(areaId: number): void {
        if(!this.areas || !this.areas['all']) return;

        for(let i=0; i<this.areas['all'].length; i++) {
            if(this.areas['all'][i].id == areaId) {
                this.currentAreaObj = this.areas['all'][i];
                break;
            }
        }
        this.currentArea.next(this.currentAreaObj);
    }
    
    getCurrentArea(): Observable<Object> {
        return this.currentArea.asObservable();
    }

    getToursForArea(areaId: number): Promise<Object[]> {
        if(!this.areaBlobs || !this.areaBlobs[areaId]) {
            console.log('getToursForArea: asking for network fetch',this.areaBlobs);
            return this.getArea(areaId).then(data => { 
                return data['tours'];
            });
        }
        return Promise.resolve(this.areaBlobs[areaId]['tours']);
    }

    getLocationsForArea(areaId: number): Promise<Object[]> {
        if(!this.areaBlobs || !this.areaBlobs[areaId]) {
            return this.getArea(areaId).then(data => {
                return this.cloneData(data['locations']);
            });
        }
        return Promise.resolve(this.cloneData(this.areaBlobs[areaId]['locations']));
    }

    // gets requested location from the CURRENT area
    getLocation(locationId: number): Promise<Object> {
        if(this.currentAreaObj == null) return Promise.resolve(null);

        let areaId = this.currentAreaObj['id'];
        return this.getLocationsForArea(areaId).then(data => {
            for(let i=0; i<data.length; i++) {
                if(data[i]['id'] == locationId) return this.cloneData(data[i]);
            }
            return null; //not found
        });
    }

    // gets requested tour by ID - must be in the current area!
    getTour(tourId: number): Promise<Object> {
        if(this.currentAreaObj == null) return Promise.resolve(null);

        let areaId = this.currentAreaObj['id'];
        return this.getToursForArea(areaId).then(data => {
            for(let i=0; i<data.length; i++) {
                if(data[i]['id'] == tourId) return this.cloneData(data[i]);
            }
            return null; //not found
        });
    }

    getArea(id: number): Promise<Object> {
        return this.getAreas().then(data => {
            if(!this.areaBlobs || !this.areaBlobs[id]) {
                return this.getBlobForArea(id)
                    .then(data => {
                        return this.cloneData(data);
                    });
            } else {
                return Promise.resolve(this.cloneData(this.areaBlobs[id]));
            }
        });
    }

    getAreas(force: boolean = false): Promise<Object> {
        if(!this.areas || force) {
            return this.traipseGeo.getPosition().then(resp => {
                console.log('traipseData position',resp);
                this.lat = resp['coords']['latitude'];
                this.lng = resp['coords']['longitude'];
                return this.getAreaList();
            });
        } else {
            return Promise.resolve(this.cloneData(this.areas));
        }
    }

    useHint(hintId: number) {
        if(this.usedHints.indexOf(hintId) == -1) {
            this.usedHints.push(hintId);
            lf.setItem('cached_usedHints', this.usedHints);
        }
    }

    getUsedHints(): Array<number> {
        return this.usedHints.slice(0);
    }

    solveChallenge(challengeId: number) {
        if(this.solvedChallenges.indexOf(challengeId) == -1) {
            this.solvedChallenges.push(challengeId);
            lf.setItem('cached_solvedChallenges', this.solvedChallenges);
        }
    }

    getSolvedChallenges(): Array<number> {
        return this.solvedChallenges.slice(0);
    }

    //******* private methods
    private getAreaList(): Promise<Object> {
        let areasUrl = this.envVariables.apiEndpoint + '/api/v2/methods/areas';
        areasUrl = areasUrl + '?lat='+this.lat+'&lng='+this.lng;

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
        console.log(blobUrl);

        return this.http.get(blobUrl)
        .toPromise()
        .then(response => {
            let json = response.json();
            this.areaBlobs[id] = this.processTourIcons(json['traipseData']);
            lf.setItem('cached_areaBlobs', this.areaBlobs);
            return this.areaBlobs[id];
        })
        .catch(this.handleError);
    }

    // this is a bit of a hack...
    private processTourIcons(data) {
        let template = '<img src="%URL%" width="23" class="tr-icon"></img>';
        let tours = data['tours'];
        for(let i=0; i<tours.length; i++) {
            let matches = tours[i]['name'].match(/^<tr-icon (\w+)>(.+)$/);
            if(matches && matches.length > 0) {
                let icon = this.icons[matches[1]];
                if(icon) {
                    tours[i]['name'] = tours[i]['name'].replace(/<tr-icon \w+>/, template.replace('%URL%', icon));
                } 
                tours[i]['name_clean'] = matches[2];
            } else {
                tours[i]['name_clean'] = tours[i]['name'];
            }
        }

        return data;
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

    // quick deep-copy method that we know will work on the kind of data we have here
    //
    // it's also reputed to be the fastest way to do this, since JSON methods have native
    // implementations...
    private cloneData(data: any) {
        return JSON.parse(JSON.stringify(data));
    }
}
