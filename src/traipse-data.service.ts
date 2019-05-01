import { Injectable, Inject } from '@angular/core';
import { Http, Response, ResponseType } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/toPromise';

import { Network } from '@ionic-native/network';
import { Platform } from 'ionic-angular';

import { TraipseGeo } from './traipse-geo.service';
import { TraipseUser } from './traipse-user.service';
import { TraipseUtils } from './traipse-utils.service';
import { TraipseGeoNotify } from './traipse-geo-notify.service';

declare var require: Function;
const lf: any = require('localforage');

declare const localStorage: any;

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseData {
    loadRetryTimeout: number = 500; //ms to wait when polling on a network request

    areaLoadingList: Array<number> = [];
    areasAreLoading: boolean = false;

    areas: any = null;
    areaBlobs: any = {};
    areasLocalized: boolean = false;
    areasUpdated: boolean = false;

    lat: number = -9999;
    lng: number = -9999;

    currentArea: BehaviorSubject<any> = new BehaviorSubject(null);
    currentAreaObj: any = null;

    // used as a message bus so the root home page can tell tabs things (and vice versa, if needed)
    tabActivity: BehaviorSubject<string> = new BehaviorSubject(null);

    apiBase: string;

    isTraipseAdmin: boolean = false;

    //TODO: these icons are a dumb hack that needs to go away (eventually...probably soon??)
    icons: Object = {
        mbu: "assets/images/icons/MBU_traipse_color.jpg"
    };

    points: number = 0; //will be updated from API after login
    usedHints: Array<any> = [];
    solvedChallenges: Array<any> = [];
    openedChallenges: Array<any> = [];
    visitedStops: Array<any> = [];
    startedTours: Array<any> = [];
    myAreas: Array<any> = [];

    //list of tour IDs that have been completed; will be updated/
    //maintained by tour status calculators (elsewhere), is kept here to have a 
    //common place to maintain it
    completedTours: Array<number> = []; 
    
    customTraipses: Array<any> = [];
    adminAreas: Array<any> = [];
    leaderboardPositions: any = {};

    currentBonusChallenge: any = null; //temporary storage area

    offline: boolean = false;

    constructor(
        @Inject(EnvVariables) public env,
        platform: Platform,
        private http: Http,
        private traipseGeo: TraipseGeo,
        private traipseGeoNotify: TraipseGeoNotify,
        private traipseUser: TraipseUser,
        private utils: TraipseUtils,
        private network: Network
    ) {
        this.apiBase = this.env.apiEndpoint + '/api/v2/methods';

        // initialize stuff from cached data
        lf.getItem('cached_usedHints').then(data => {
            if(data && data.length > 0) {
                this.usedHints = data
            }
        });
        lf.getItem('cached_solvedChallenges').then(data => {
            if(data && data.length > 0) {
                this.solvedChallenges = data
            }
        });
        lf.getItem('cached_openedChallenges').then(data => {
            if(data && data.length > 0) {
                this.openedChallenges = data
            }
        });
        lf.getItem('cached_visitedStops').then(data => {
            if(data && data.length > 0) {
                this.visitedStops = data
            }
        });
        lf.getItem('cached_startedTours').then(data => {
            if(data && data.length > 0) {
                this.startedTours = data
            }
        });

        platform.ready().then(() => {
            this.network.onDisconnect().subscribe(() => this.setOffline());
            this.network.onConnect().subscribe(() => this.setOnline());
        });
       
        //TODO: actually cache areas for offline use ONLY
        //NOTE myAreas is *not* cached locally - list is only provided by API
    }

    sendTabMessage(message: string): void {
        this.tabActivity.next(message);
    }
    getTabActivity(): Observable<string> {
        return this.tabActivity.asObservable();
    }

    getSlideshowSeen(): boolean {
        return (localStorage.getItem('slideshow_seen')=="true");
    }

    setSlideshowSeen(state: boolean) {
        localStorage.setItem('slideshow_seen', state);
    }

    getCurrentTour(): Object {
        let id = localStorage.getItem('activeTour');
        let ts = localStorage.getItem('activeTourTs');
        let custom = localStorage.getItem('activeTourCustom');
        if(id!==null) id = parseInt(id);
        if(ts!==null) ts = parseInt(ts);
        if(custom!==null) custom = (custom=="true"); //cast to boolean
        return {
            tourId: id,
            timestamp: ts,
            custom: custom
        };
    }

    setCurrentTour(tourId: number, timestamp: number, custom: boolean) {
        localStorage.setItem('activeTour', tourId);
        localStorage.setItem('activeTourTs', timestamp);
        localStorage.setItem('activeTourCustom', custom);
    }

    clearCurrentTour(): void {
        localStorage.removeItem('activeTour');
        localStorage.removeItem('activeTourTs');
        localStorage.removeItem('activeTourCustom');
    }

    // completedTours manipulation
    getCompletedTours(): Array<number> {
        return this.cloneData(this.completedTours);
    }
    addCompletedTour(id: number): void {
        // avoid dups
        if(this.completedTours.indexOf(id) == -1) {
            this.completedTours.push(id);
        }
    }
    clearCompletedTours(): void {
        this.completedTours = [];
    }

    // use this to set the area based on UI interaction
    // updates the currentArea Observable, which basically acts
    // as a message bus to inform any interested views about changes to
    // the current area...
    // 
    // returns the selected area object
    setCurrentArea(areaId: number): any {
        if(!this.areas || !this.areas['all']) return null;

        console.log('setCurrentArea to',areaId);

        if(areaId == -1) {
            // do a fake value
            this.currentAreaObj = {
                id: -1,
                name: 'Select an area'
            };
        } else {
            for(let i=0; i<this.areas['all'].length; i++) {
                if(this.areas['all'][i].id == areaId) {
                    this.currentAreaObj = this.areas['all'][i];
                    console.log('successfully set area',this.currentAreaObj);
                    break;
                }
            }
        }
        this.currentArea.next(this.currentAreaObj);
        this.updateGeoNotify();

        return this.cloneData(this.currentAreaObj);
    }

    getCurrentArea(): Observable<any> {
        return this.currentArea.asObservable();
    }

    // return the current area object synchronously - note, can return null!
    getCurrentAreaSync(): any {
        return this.cloneData(this.currentAreaObj);
    }

    getCurrentAreaId(): number {
        if(!this.currentAreaObj || !this.currentAreaObj['id']) {
            return null;
        } 
        return this.currentAreaObj['id'];
    }

    // functions called on login/logout to refresh data
    hasLoggedIn(): Promise<any> {
        return new Promise((resolve,reject) => {
            this.getAreas().then(data => {
                //this.pushCurrentArea();
                resolve();
            });
        });
    }
    //hasLoggedOut() needs to be called from UI logout function *after* user
    //credentials are destroyed.
    hasLoggedOut(): Promise<any> {
        return new Promise((resolve,reject) => {
            this.setOnline(); //clear error state that can be created by bad credentials
            this.isTraipseAdmin = false;
            this.getAreas().then(data => {
                this.pushCurrentArea();
                resolve();
            });
        });
    }

    isAdmin(): boolean {
        return this.isTraipseAdmin;
    }

    // pokes the observable so listers re-load their area data
    pushCurrentArea(): void {
        if(!this.currentAreaObj) {
            console.log('pushCurrentArea no area obj');
            console.log(this.currentAreaObj);
            return;
        }
        console.log('pushing current area',this.currentAreaObj['id']);
        this.setCurrentArea(this.currentAreaObj['id']);
    }

    getToursForArea(areaId: number): Promise<any[]> {
        if(!this.areaBlobs || !this.areaBlobs[areaId] || this.areasUpdated) {
            return this.getArea(areaId).then(data => { 
                return data['tours'];
            })
            .catch(this.handleError);
        } else {
            return Promise.resolve(this.cloneData(this.areaBlobs[areaId]['tours']));
        }
    }

    getMyData(): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(status) {
                    let data = {
                        points: this.points,
                        areas: this.cloneData(this.myAreas),
                        tours: this.cloneData(this.startedTours),
                        challenges: this.cloneData(this.solvedChallenges),
                        stops: this.cloneData(this.visitedStops),
                        leaderboards: this.cloneData(this.leaderboardPositions)
                    };
                    resolve(data);
                } else {
                    resolve(false);
                }
            });
        });
    }

    // gets the categories from the last-loaded blob - these should always be the same across
    // multiple areas, so it doesn't really matter what the last loaded one was
    getCategories(): Promise<any> {
        let areaId = this.getCurrentAreaId();
        if(!areaId) return Promise.reject('no_current_area');

        if(!this.areaBlobs || !this.areaBlobs[areaId] || this.areasUpdated) {
            return this.getArea(areaId).then(data => { 
                return data['categories'];
            })
            .catch(this.handleError);
        } else {
            return Promise.resolve(this.cloneData(this.areaBlobs[areaId]['categories']));
        }
    }

    getLocationsForArea(areaId: number, returnClone: boolean = true): Promise<any[]> {
        if(!this.areaBlobs || !this.areaBlobs[areaId] || this.areasUpdated) {
            return this.getArea(areaId).then(data => {
                if(!returnClone) { // used internally to prevent memory issues when iterating stops
                    return data['locations'];
                } else {
                    return this.cloneData(data['locations']);
                }
            })
            .catch(this.handleError);
        } else {
            if(!returnClone) {
                return Promise.resolve(this.areaBlobs[areaId]['locations']);
            } else {
                return Promise.resolve(this.cloneData(this.areaBlobs[areaId]['locations']));
            }
        }
    }

    getNotificationsForArea(areaId: number): Promise<any[]> {
        if(!this.areaBlobs || !this.areaBlobs[areaId] || this.areasUpdated) {
            return this.getArea(areaId).then(data => {
                return this.cloneData(data['geofenced_notifications']);
            })
            .catch(this.handleError);
        } else {
            return Promise.resolve(this.cloneData(this.areaBlobs[areaId]['geofenced_notifications']));
        }
    }

    // gets requested location from the CURRENT area
    getStop(locationId: number): Promise<any> {
        if(this.currentAreaObj == null) return Promise.resolve(null);

        let areaId = this.currentAreaObj['id'];
        return this.getLocationsForArea(areaId, false).then(data => {
            for(let i=0; i<data.length; i++) {
                if(data[i]['id'] == locationId) return this.cloneData(data[i]);
            }
            return null; //not found
        })
        .catch(this.handleError);
    }

    // gets requested tour by ID - must be in the current area!
    getTour(tourId: number): Promise<any> {
        if(this.currentAreaObj == null) return Promise.resolve(null);

        let areaId = this.currentAreaObj['id'];
        return this.getToursForArea(areaId).then(data => {
            for(let i=0; i<data.length; i++) {
                if(data[i]['id'] == tourId) return this.cloneData(data[i]);
            }
            return null; //not found
        })
        .catch(this.handleError);
    }

    getCustomTraipse(traipseId: number): Promise<any> {
        return new Promise((resolve,reject) => {
            for(let ct of this.customTraipses) {
                if(ct.id == traipseId) {
                    resolve(this.cloneData(ct));
                    return;
                } 
            }
            reject('no_such_custom_traipse');
        });
    }

    // returns all custom Traipses, (optionally) filtered by areaId
    getAllCustomTraipse(areaId: number = null): Promise<any> {
        return new Promise((resolve,reject) => {
            if(areaId != null) {
                let out = [];
                for(let t of this.customTraipses) {
                    if(t.area_id == areaId) {
                        out.push(this.cloneData(t));
                    }
                }
                resolve(out);
            } else {
                resolve(this.cloneData(this.customTraipses));
            }
        });
    }

    getAreaMeta(id: number): Promise<any> {
        return this.getAreas().then(data => {
            for(let a of data['all']) {
                if(a.id == id) return this.cloneData(a);
            }
        });
    }

    getArea(id: number): Promise<any> {
        return new Promise((resolve,reject) => {
            this.getAreas().then(data => {
                if(!this.areaBlobs || !this.areaBlobs[id] || this.areasUpdated) {
                    this.areasUpdated = false;

                    let testAndResolve = () => {
                        if(this.areaLoadingList.indexOf(id) != -1) {
                            // poll and wait...a request is already in flight
                            setTimeout(testAndResolve, this.loadRetryTimeout);
                        } else {
                            this.areaLoadingList.push(id);

                            this.getBlobForArea(id)
                                .then(data => {
                                    resolve(this.cloneData(data));
                                    this.areaLoadingList.splice(this.areaLoadingList.indexOf(id),1);
                                })
                                .catch((err) => {
                                    reject(err);
                                    this.handleError(err)
                                });
                        }
                    };

                    testAndResolve();
                } else {
                    resolve(this.cloneData(this.areaBlobs[id]));
                }
            });
        });
    }

    getAreas(force: boolean = false): Promise<any> {
        return new Promise((resolve,reject) => {
            if(!this.areas || force) {
                if(force) {
                    // clear local data
                    this.areas = null
                    this.areaBlobs = {};
                }
                this.areasUpdated = true;

                let testAndResolve = () => {
                    //console.log('getAreas testAndResolve...',this.areasAreLoading);
                    if(this.areasAreLoading) {
                        setTimeout(testAndResolve, this.loadRetryTimeout);
                    } else {
                        this.areasAreLoading = true;
                        this.traipseGeo.getPosition().then(resp => {
                            this.lat = resp['coords']['latitude'];
                            this.lng = resp['coords']['longitude'];
        
                            this.getAreaList().then((data) => {
                                this.areasUpdated = false;

                                let finish = () => {
                                    resolve(data);
                                    this.areasAreLoading = false;
                                };

                                if(force) {
                                    this.clearCaches().then(finish);
                                } else {
                                    finish();
                                }
                            });
                        });
                    }
                };

                testAndResolve();
            } else {
                resolve(this.cloneData(this.areas));
            }
        });
    }

    useHint(hintId: number) {
        if(!this.hasUsedHint(hintId)) {
            let data = {id: hintId, saved: false};
            this.saveHints([hintId])
                .then(() => {
                    data['saved'] = true;
                    this.usedHints.push(data);
                    lf.setItem('cached_usedHints', this.usedHints);
                })
                .catch(() => {
                    console.log('failed to save hint',hintId,'to server; keeping unsaved in cache');
                    this.usedHints.push(data);
                    lf.setItem('cached_usedHints', this.usedHints);
                });
        }
    }

    startTour(tourId: number) {
        if(!tourId && tourId !== 0) return;
        if(this.startedTours.map((t) => t.id).indexOf(tourId) == -1) {
            let data = {id: tourId, saved: false};
            this.saveTours([tourId])
                .then(() => {
                    data['saved'] = true;
                    this.startedTours.push(data);
                    lf.setItem('cached_startedTours', this.startedTours);
                })
                .catch(() => {
                    console.log('failed to save tour',tourId,'to server; keeping in cache');
                    this.startedTours.push(data);
                    lf.setItem('cached_startedTours', this.startedTours);
                });
        }
    }

    createCustomTraipse(stops: Array<any>, categories: Array<number> = [], name: string = null, desc: string = null): Promise<any> {
        return new Promise((resolve,reject) => {
            if(!stops || stops.length == 0) {
                reject('bad_args');
                return;
            }

            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    reject('login_required');
                    return;
                }
                let saveUrl = this.apiBase + '/custom_traipse';

                this.traipseUser.getAuthParams().then((params) => {
                    params.set('area_id',this.getCurrentAreaId().toString());
                    if(name) {
                        params.set('name',name);
                    }
                    if(desc) {
                        params.set('description',desc);
                    }
                    let stopIds = stops.map((stop) => stop.id);
                    let postData = params.toString() + '&' + this.utils.postArrayString('location_ids',stopIds);
                    if(categories.length > 0) {
                        postData = postData + '&' + this.utils.postArrayString('category_ids',categories);
                    }

                    this.http
                        .post(saveUrl, postData, { headers: this.utils.postHeaders() })
                        .subscribe(
                            (data) => {
                                let result = data.json();
                                console.log(result);
                                if(!result['success']) {
                                    reject(result['error']);
                                } else {
                                    let out = result['custom_traipse'];
                                    this.customTraipses.push(out);
                                    resolve(this.cloneData(out));
                                }
                            },
                            (err) => {
                                console.log('error creating custom traipse!',err);
                                reject(err);
                            }
                        );
                });
            });
        });
    }

    fetchNotification(id: number): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    reject('login_required');
                    return;
                }
                let fetchUrl = this.apiBase + '/notification';
                this.traipseUser.getAuthParams().then((params) => {
                    params.set('id', id.toString());
                    fetchUrl = fetchUrl + '?' + params.toString();

                    this.http
                        .get(fetchUrl)
                        .subscribe(
                            data => {
                                resolve(data.json());
                            },
                            err => {
                                console.log('problem fetching notification',id,':',err);
                                reject(err);
                            }
                        );
                });
            });
        });
    }

    deleteCustomTraipse(id: number): Promise<any> {
        return new Promise((resolve,reject) => {
            if(!id) {
                reject('bad_args');
                return;
            }

            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    reject('login_required');
                    return;
                }
                let deleteUrl = this.apiBase + '/custom_traipse';

                this.traipseUser.getAuthParams().then((params) => {
                    deleteUrl = deleteUrl + '?' + params.toString() + '&custom_traipse_id=' + id.toString();

                    this.http
                        .delete(deleteUrl)
                        .subscribe(
                            () => {
                                for(let i=0; i<this.customTraipses.length; i++) {
                                    if(this.customTraipses[i].id == id) {
                                        this.customTraipses.splice(i,1); //remove from local list
                                    }
                                }
                                resolve();
                            },
                            (err) => {
                                console.log('error deleteing custom traipse!',err);
                                reject(err);
                            }
                        );
                });
            });
        });
    }

    visitStop(stopId: number) {
        if(!stopId && stopId !== 0) return;
        if(this.visitedStops.map((s) => s.id).indexOf(stopId) == -1) {
            let data = {id: stopId, saved: false};
            this.saveStops([stopId])
                .then(() => {
                    data['saved'] = true;
                    this.visitedStops.push(data);
                    lf.setItem('cached_visitedStops', this.visitedStops);
                })
                .catch(() => {
                    console.log('failed to save stop',stopId,'to server; keeping in cache');
                    this.visitedStops.push(data);
                    lf.setItem('cached_visitedStops', this.visitedStops);
                });
        }
    }

    // to be called when a challenge is first opened
    timestampChallenge(challengeId: number, stopId?: number, tourId?: number) {
        if(!this.hasOpenedChallenge(challengeId)) {
            let data = {id: challengeId, stop_id: stopId, tour_id: tourId, when: new Date().getTime(), saved: false};
            this.saveChallenge(challengeId, stopId, tourId, null, new Date().getTime())
                .then(() => {
                    data['saved'] = true;
                    this.openedChallenges.push(data);
                    lf.setItem('cached_openedChallenges', this.openedChallenges);
                })
                .catch(() => {
                    console.log('failed to timestamp challenge',challengeId,'to server; keeping unsaved in cache');
                    this.openedChallenges.push(data);
                    lf.setItem('cached_openedChallenges', this.openedChallenges);
                });
        }
    }

    solveChallenge(challengeId: number, solutionId: number, stopId?: number, tourId?: number) {
        if(!this.hasSolvedChallenge(challengeId)) {
            let ts = new Date().getTime();
            let data = {id: challengeId, sol_id: solutionId, stop_id: stopId, tour_id: tourId, when: ts, saved: false};
            this.saveChallenge(challengeId, stopId, tourId, solutionId, ts)
                .then(() => {
                    data['saved'] = true;
                    this.solvedChallenges.push(data);
                    lf.setItem('cached_solvedChallenges', this.solvedChallenges);
                })
                .catch(() => {
                    console.log('failed to solve challenge',challengeId,'to server; keeping unsaved in cache');
                    this.solvedChallenges.push(data);
                    lf.setItem('cached_solvedChallenges', this.solvedChallenges);
                });
        }
    }

    getSolvedChallenges(): Array<number> {
        return this.solvedChallenges.map((elem) => elem.id);
    }

    getVisitedStops(): Array<number> {
        return this.visitedStops.map((elem) => elem.id);
    }

    getUsedHints(): Array<number> {
        return this.usedHints.map((elem) => elem.id);
    }

    // loads data from server and updates our data structures as relevant
    loadData(): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    // silently ignore
                    resolve(false);
                    return;
                }

                // clear this stuff first
                this.myAreas = [];
                this.areas = null
                this.areaBlobs = {};
                this.customTraipses = [];
                this.points = 0;
                this.usedHints = [];
                this.solvedChallenges = [];
                this.openedChallenges = [];
                this.visitedStops = [];
                this.startedTours = [];

                let dataUrl = this.apiBase + '/player_data';
                this.traipseUser.getAuthParams().then((params) => {
                    dataUrl = dataUrl + '?' + params.toString();

                    this.http
                        .get(dataUrl)
                        .subscribe(
                            data => {
                                let resp = data.json();
                                this.parseUserData(resp);
                                resolve(true);
                                
                                //make sure we're up to date too
                                this.syncCaches().then(() => {
                                });
                            },
                            err => {
                                console.log('network problem: failed to load user data',err);
                                reject(err);
                            }
                        );
                });
            });
        });
    }

    syncCaches(): Promise<any> {
        let pList = [];
        pList.push(this.syncUsedHints());
        pList.push(this.syncSolvedChallenges());
        pList.push(this.syncOpenedChallenges());
        pList.push(this.syncVisitedStops());
        pList.push(this.syncStartedTours());

        return Promise.all(pList)
            .then(() => {
                console.log('sync promises completed');
            }); // no catch, so that the caller will get lower-down errors
    }

    loginData(): Promise<any> {
        return new Promise((resolve,reject) => {
            this.clearCaches().then(() => {
                this.hasLoggedIn().then(() => resolve());
            });
        });
    }

    logoutData(force: boolean = false): Promise<any> {
        return new Promise((resolve,reject) => {
            this.points = 0;
            this.usedHints = [];
            this.solvedChallenges = [];
            this.openedChallenges = [];
            this.visitedStops = [];
            this.startedTours = [];
            this.myAreas = [];
            this.areas = null
            this.areaBlobs = {};
            this.customTraipses = [];
            console.log('---> logoutData just cleared customTraipses');

            this.syncCaches()
                .then(
                    () => {
                        lf.removeItem('cached_usedHints');
                        lf.removeItem('cached_solvedChallenges');
                        lf.removeItem('cached_openedChallenges');
                        lf.removeItem('cached_visitedStops');
                        lf.removeItem('cached_startedTours');
        
                        this.clearCaches().then(() => {
                            //DON'T call hasLoggedOut here! results in re-loading blob data before
                            //user logout has happened...
                            //this.hasLoggedOut().then(() => resolve());
                            resolve();
                        });
                    },
                    (err) => {
                        console.log('error syncing caches before logout!',err);
                        if(force) {
                            console.log('...forcing cleanup');
                            // clean up anyway and resolve
                            lf.removeItem('cached_usedHints');
                            lf.removeItem('cached_solvedChallenges');
                            lf.removeItem('cached_openedChallenges');
                            lf.removeItem('cached_visitedStops');
                            lf.removeItem('cached_startedTours');
        
                            this.clearCaches().then(() => {
                                this.getAreas().then(() => this.pushCurrentArea()); //refresh the areas list and notify
                                resolve();
                            });
                        } else {
                            reject('sync_failed');
                        }
                    }
                );
        });
    }

    rateLocation(locationId: number, stars: number): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    // silently ignore
                    resolve();
                    return;
                }

                let rateUrl = this.apiBase + '/rate';
                this.traipseUser.getAuthParams().then((params) => {
                    params.set('location_id', locationId.toString());
                    params.set('stars', stars.toString());

                    this.http
                        .post(rateUrl, params.toString(), { headers: this.utils.postHeaders() })
                        .subscribe(
                            data => {
                                // success, don't actually care to do anything with data
                                resolve();
                            },
                            err => {
                                console.log('network error posting rating',err);
                                reject(err);
                            }
                        );
                });

            });
        });
    }
    
    logSocialShare(shareType: string, locationId: number = null, areaId: number = null, tourId: number = null, customTourId: number = null): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    // need to be logged in to do a social share; shouldn't have
                    // gotten here if not logged in...
                    reject('not_logged_in');
                    return;
                }

                if(!shareType || (shareType != 'twitter' && shareType != 'facebook')) {
                    reject('type_not_set');
                    return;
                }
                if(!locationId && !areaId && !tourId) {
                    reject('params_not_set');
                    return;
                }

                let url;
                if(customTourId != null) {
                    url = this.apiBase + '/share_custom_traipse';
                } else {
                    url = this.apiBase + '/social';
                }
                this.traipseUser.getAuthParams().then((params) => {
                    params.set('share_type', shareType);
                    if(locationId != null) {
                        params.set('location_id', locationId.toString());
                    }
                    if(areaId != null) {
                        params.set('area_id', areaId.toString());
                    }
                    if(tourId != null) {
                        params.set('tour_id', tourId.toString());
                    }
                    if(customTourId != null && tourId == null) {
                        params.set('custom_traipse_id', customTourId.toString());
                    }

                    this.http
                        .post(url, params.toString(), { headers: this.utils.postHeaders() })
                        .subscribe(
                            data => {
                                // success; re-parse update userData
                                let rewardData = data.json();
                                this.parseRewardData(rewardData);
                                resolve(rewardData);
                            },
                            err => {
                                console.log('network error logging social share',err);
                                reject(err);
                            }
                        );
                });
            });
        });
    }

    getCurrentBonusChallenge(): any {
        return this.currentBonusChallenge;
    }
    
    setCurrentBonusChallenge(challenge: any) {
        this.currentBonusChallenge = this.cloneData(challenge);
    }
    
    setOffline() {
        console.log('-->TraipseData going offline');
        this.offline = true;
    }
    setOnline() {
        console.log('-->TraipseData going online');
        this.offline = false;
    }
    getOfflineStatus() {
        return this.offline;
    }

    registerPushToken(token: string): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn()
                .then((status) => {
                    if(status) {
                        // send token
                        let tokenUrl = this.apiBase + '/register_device';

                        this.traipseUser.getAuthParams().then((params) => {
                            params.set('token',token);
    
                            this.http
                                .post(tokenUrl, params.toString(), { headers: this.utils.postHeaders() })
                                .subscribe(
                                    data => {
                                        resolve('success');
                                    },
                                    err => {
                                        console.log('network or other issue saving push token',err);
                                        reject(err);
                                    }
                                );
                        });
                    } else {
                        // not actually logged in...
                        resolve('not_logged_in');
                    }

                })
                .catch((err) => {
                    reject('login_status_unknown');
                });
        });

    }

    getAdminAreas(): Array<any> {
        return this.cloneData(this.adminAreas);
    }

    //******* private methods
    // clear all blob caches - used on login/logout so data is reloaded properly
    private clearCaches() {
        return new Promise((resolve,reject) => {
            lf.keys().then((keys) => {
                keys.map((k) => {
                    if(k.match(/^cached_.+$/)) {
                        lf.removeItem(k);
                    }
                });

                resolve();
            });
        });
    }

    // reset and the geoNotify service and refresh the list of notifications it's monitoring
    private updateGeoNotify() {
        this.traipseGeoNotify.clearAll();
        this.getNotificationsForArea(this.currentAreaObj.id).then((data) => {
            console.log('--->TraipseData setting up geonotifications',data);
            for(let n of data) {
                if(!n.disabled) {
                    this.traipseGeoNotify.add(n);
                }
            }
        });
    }
    
    private syncUsedHints(): Promise<any> {
        return new Promise((resolve,reject) => {
            let toSave = [];
            for(let hint of this.usedHints) {
                if(!hint.saved) {
                    toSave.push(hint.id);
                }
            }

            if(toSave.length == 0) {
                resolve();
                return;
            }

            this.saveHints(toSave)
                .then(() => {
                    // success; update usedHints
                    for(let hint of this.usedHints) {
                        if(!hint.saved) {
                            hint.saved = true;
                        }
                    }
                    lf.setItem('cached_usedHints', this.usedHints);
                    resolve();
                })
                .catch((err) => {
                    reject('hint_sync_failed');
                });
        });
    }

    private syncSolvedChallenges(): Promise<any> {
        return new Promise((resolve,reject) => {
            let toSave = [];
            for(let chal of this.solvedChallenges) {
                if(!chal.saved) {
                    toSave.push({id: chal.id, 
                        stop_id: chal.stop_id, 
                        tour_id: chal.tour_id, 
                        sol_id: chal.sol_id, 
                        ts: chal.when});
                }
            }

            if(toSave.length == 0) {
                resolve();
                return;
            }

            let promises = [];
            for(let save of toSave) {
                promises.push(
                    this.saveChallenge(save.id, save.stop_id, save.tour_id, save.sol_id, save.ts)
                        .then(() => {
                            // success; update solvedChallenges
                            for(let chal of this.solvedChallenges) {
                                if(!chal.saved) {
                                    chal.saved = true;
                                }
                            }
                        })
                );
            }

            Promise.all(promises)
                .then(() => {
                    lf.setItem('cached_solvedChallenges', this.usedHints);
                    resolve();
                })
                .catch((err) => {
                    reject('solvedChallenges_sync_failed');
                });
        });
    }

    private syncOpenedChallenges(): Promise<any> {
        return new Promise((resolve,reject) => {
            let toSave = [];
            for(let chal of this.openedChallenges) {
                if(!chal.saved) {
                    toSave.push({id: chal.id, 
                        stop_id: chal.stop_id, 
                        tour_id: chal.tour_id, 
                        ts: chal.when});
                }
            }

            if(toSave.length == 0) {
                resolve();
                return;
            }

            let promises = [];
            for(let save of toSave) {
                promises.push(
                    this.saveChallenge(save.id, save.stop_id, save.tour_id, null, save.ts)
                        .then(() => {
                            // success; update openedChallenges
                            for(let chal of this.openedChallenges) {
                                if(!chal.saved) {
                                    chal.saved = true;
                                }
                            }
                        })
                );
            }

            Promise.all(promises)
                .then(() => {
                    lf.setItem('cached_openedChallenges', this.usedHints);
                    resolve();
                })
                .catch((err) => {
                    reject('openedChallenges_sync_failed');
                });
        });
    }

    private syncVisitedStops(): Promise<any> {
        return new Promise((resolve,reject) => {
            let toSave = [];
            for(let stop of this.visitedStops) {
                if(!stop.saved) {
                    toSave.push(stop.id);
                }
            }

            if(toSave.length == 0) {
                resolve();
                return;
            }

            this.saveStops(toSave)
                .then(() => {
                    // success; update visitedStops
                    for(let stop of this.visitedStops) {
                        if(!stop.saved) {
                            stop.saved = true;
                        }
                    }
                    lf.setItem('cached_visitedStops', this.visitedStops);
                    resolve();
                })
                .catch((err) => {
                    reject('stop_sync_failed');
                });
        });
    }

    private syncStartedTours(): Promise<any> {
        return new Promise((resolve,reject) => {
            let toSave = [];
            for(let tour of this.startedTours) {
                if(!tour.saved) {
                    toSave.push(tour.id);
                }
            }

            if(toSave.length == 0) {
                resolve();
                return;
            }

            this.saveTours(toSave)
                .then(() => {
                    // success; update startedTours
                    for(let tour of this.startedTours) {
                        if(!tour.saved) {
                            tour.saved = true;
                        }
                    }
                    lf.setItem('cached_startedTours', this.startedTours);
                    resolve();
                })
                .catch((err) => {
                    reject('tour_sync_failed');
                });
        });
    }

    private parseRewardData(data: any) {
        for(let a of this.myAreas) {
            if(a.id == data.area_id) {
                a.reward_points = data.reward_points;
                return;
            }
        }
        // didn't find this area in myAreas, so add it
        let a = {id: data.area_id, points: 0, reward_points: data.reward_points};
        this.myAreas.push(a);
    }

    private parseUserData(data: any) {
        // just set this
        this.points = data['myData']['points'];
        //this.rewardPoints[this.getCurrentAreaId()] = data['myData']['reward_points'];
        
        if(data['myData']['traipse_admin']) {
            this.isTraipseAdmin = true;
        } else {
            this.isTraipseAdmin = false;
        }

        // stuff that we use with no further parsing
        this.adminAreas = this.cloneData(data['myData']['administrated_areas']);
        this.leaderboardPositions = this.cloneData(data['myData']['leaderboard_positions']);

        console.log('adminAreas',this.adminAreas,'leaderboardPositions',this.leaderboardPositions); 

        // extract data types from input
        let challenges = data['myData']['challenges'];
        let hints = data['myData']['hints'];
        let locations = data['myData']['locations'];
        let tours = data['myData']['tours'];
        let areas = data['myData']['user_areas'];
        let customTraipses = data['myData']['custom_traipses'];

        // send name over to the user library
        this.traipseUser.setName(data['myData']['name']);
        
        // make objects for inserting into our local arrays
        for(let id of challenges) {
            if(this.hasSolvedChallenge(id)) {
                continue;
            }
            let c = {id: id, sol_id: null, when: null, saved: true};
            this.solvedChallenges.push(c);
        }
        for(let id of hints) {
            if(this.hasUsedHint(id)) {
                continue;
            }
            let h = {id: id, saved: true};
            this.usedHints.push(h);
        }
        for(let id of locations) {
            if(this.visitedStops.map((l) => l.id).indexOf(id) != -1) {
                continue;
            }
            let s = {id: id, saved: true};
            this.visitedStops.push(s);
        }
        for(let id of tours) {
            if(this.startedTours.map((t) => t.id).indexOf(id) != -1) {
                continue;
            }
            let t = {id: id, saved: true};
            // tour progess will need to be computed using visitedStops 
            this.startedTours.push(t);
        }
        for(let area of areas) {
            let a = {id: area.area_id, points: area.points, reward_points: area.reward_points};
            this.myAreas.push(a);
        }
        for(let ct of customTraipses) {
            // traipses we created in this session might already be in the array, so don't
            // duplicate
            if(this.customTraipses.map((t) => t.id).indexOf(ct.id) != -1) {
                continue;
            }
            this.customTraipses.push(ct);

            console.log(ct);
        }
        console.log(this.customTraipses);
        //TODO: save updated arrays to localstorage?? 
    }

    private hasSolvedChallenge(challengeId: number): boolean {
        return (this.solvedChallenges.map((c) => c.id).indexOf(challengeId) != -1);
    }
    private hasOpenedChallenge(challengeId: number): boolean {
        return (this.openedChallenges.map((c) => c.id).indexOf(challengeId) != -1);
    }
    private hasUsedHint(hintId: number): boolean {
        return (this.usedHints.map((h) => h.id).indexOf(hintId) != -1);
    }

    private saveHints(hintIds: Array<number>): Promise<any> {
        return this.saveIdList('hints',hintIds);
    }
    private saveStops(locationIds: Array<number>): Promise<any> {
        return this.saveIdList('locations',locationIds);
    }
    private saveTours(tourIds: Array<number>): Promise<any> {
        return this.saveIdList('hints',tourIds);
    }
    private saveIdList(itemType: string, itemIds: Array<number>): Promise<any> {
        let allowedTypes = ['tours','locations','hints'];

        return new Promise((resolve,reject) => {
            if(allowedTypes.indexOf(itemType) == -1) {
                reject('invalid_type');
            }
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    reject('login_required');
                    return;
                } 
                let saveUrl = this.apiBase + '/add_' + itemType;

                this.traipseUser.getAuthParams().then((params) => {
                    let postData = params.toString() + '&' + this.utils.postArrayString('ids',itemIds);
    
                    this.http
                        .post(saveUrl, postData, { headers: this.utils.postHeaders() })
                        .subscribe(
                        data => {
                                resolve(data.json());
                            },
                            err => {
                                console.log('network or other issue saving ids',err);
                                reject(err);
                            }
                        );
                });

            });
        });
    }

    private saveChallenge(challengeId: number, stopId?: number, tourId?: number, solutionId?: number, timestamp?: number): Promise<any> {
        return new Promise((resolve,reject) => {
            this.traipseUser.isLoggedIn().then((status) => {
                if(!status) {
                    reject('login_required');
                    return;
                }

                let saveUrl = this.apiBase + '/answer';

                this.traipseUser.getAuthParams().then((params) => {
                    params.set('challenge_id', challengeId.toString());
                    if(solutionId) {
                        params.set('solution_id', solutionId.toString());
                    }
                    if(timestamp && solutionId) {
                        params.set('updated_at', timestamp.toString());
                    } else if(timestamp) {
                        params.set('created_at', timestamp.toString());
                    }
                    if(tourId) {
                        params.set('tour_id', tourId.toString());
                    }
                    if(stopId) {
                        params.set('location_id', stopId.toString());
                    }
    
                    this.http
                        .post(saveUrl, params.toString(), {headers: this.utils.postHeaders()})
                        .subscribe(
                            data => {
                                let resp = data.json();
                                resolve();
                            },
                            err => {
                                reject('save failed');
                            }
                        );
                });
            });
        });
    }

    private getAreaList(): Promise<any> {
        let areasUrl = this.apiBase + '/areas';
        areasUrl = areasUrl + '?lat='+this.lat+'&lng='+this.lng;

        if(this.offline || !this.areasUpdated) {
            // return a cached one
            return lf.getItem('cached_areas').then((areas) => {
                if(areas) {
                    //console.log('!!!getting cached areas');
                    this.areas = areas;
                    if(this.offline) {
                        areas['offline'] = true;
                    }
                    return areas;
                } else {
                    return Promise.reject('no_areas');
                }
            });
        } else {
            console.log('doing online areas fetch');
            return this.traipseUser.getAuthParams().then((params) => {
                if(params.get('user_token') != null) { // if null, not logged in
                    areasUrl = areasUrl.replace('/areas','/admin_areas');
                    areasUrl = areasUrl + '&' + params.toString();
                }

                return this.http.get(areasUrl)
                    .toPromise()
                    .then(response => {
                        let json = response.json();
                        this.areas = json['areas'];
                        lf.setItem('cached_areas', this.areas);
                        return json['areas'];
                    })
                    .catch((err) => {
                        // return a cached area list, if one exists
                        this.handleNetworkError(err);
                        return lf.getItem('cached_areas').then((areas) => {
                            if(areas) {
                                console.log('!!!offline; getting cached areas');
                                this.areas = areas;
                                areas['offline'] = true;
                                return areas;
                            } else {
                                return Promise.reject('no_areas');
                            }
                        });
                    });
            });
        }
    }

    // gets data and sticks it in arrays; promise resolves when the 
    // data is done and available
    private getBlobForArea(id: number): Promise<any> {
        return new Promise((resolve,reject) => {
            let path = this.findAreaPath(id);

            if(path === null) {
            //return Promise.reject('no_such_area');
            return null;
            }

            let blobUrl = this.env.apiEndpoint + path;
            let needsAuth = false;

            this.traipseUser.isLoggedIn().then((loginStatus) => {
                if(loginStatus && this.shouldGetAdminBlob(id)) {
                    // edit path to switch 'blob' to 'admin_blob'
                    blobUrl = blobUrl.replace('/blob','/admin_blob');
                }
        
                // fetching these is trivial, so always do it even if we don't actually need them to
                // simplify code path; could be refactored for efficiency...
                this.traipseUser.getAuthParams().then((params) => {
                    if(loginStatus) {
                        blobUrl = blobUrl + '&' + params.toString();
                    }

                    // check cache and see if we can return from there instead
                    lf.getItem('cached_areaBlob_ts_'+id)
                        .then((ts) => {
                            if(ts && ts == this.findAreaTs(id)) {
                                //console.log('!!! think I have an area cache hit: area',id,'ts',ts);
                                return Promise.resolve('cache_hit');
                            } else { 
                                return Promise.reject('cache_miss');
                            }
                        })
                        .then(
                            (r) => {
                                lf.getItem('cached_areaBlobs_'+id)
                                    .then((data) => {
                                        if(!data) {
                                            reject('cache_data_missing');
                                        } else {
                                            this.areaBlobs[id] = data;
                                            resolve(this.areaBlobs[id]);
                                        }
                                    });
                            },
                            (e) => {
                                if(e == 'cache_miss') {
                                    console.log('problem with cache fetch',e);
                                    this.http.get(blobUrl)
                                        .toPromise()
                                        .then((response) => {
                                            let json = response.json();
                                            this.areaBlobs[id] = this.processTourIcons(json['traipseData']);
                                            lf.setItem('cached_areaBlobs_'+id, this.areaBlobs[id]);
                                            lf.setItem('cached_areaBlob_ts_'+id, this.findAreaTs(id));
                                            resolve(this.areaBlobs[id]);
                                        })
                                        .catch((e) => {
                                            reject(e);
                                            this.handleNetworkError(e);
                                        });
                                } else {
                                    reject(e);
                                }
                            }
                        )
                        .catch((e) => {
                            reject(e);
                            this.handleNetworkError(e)
                        });
                });

            });

        });
    }

    // helper to check various critera and see if this user should get the
    // admin blob for the passed-in area id
    private shouldGetAdminBlob(areaId: number): boolean {
        if(this.isTraipseAdmin) {
            return true;
        }

        if(this.adminAreas && this.adminAreas.indexOf(areaId) > -1) {
            return true;
        }

        let ugcInfo = this.findAreaUGCCounts(areaId);
        if(ugcInfo.tours > 0 || ugcInfo.locations > 0) {
            return true;
        }

        return false;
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

    private findAreaTs(id: number): string {
        if(!this.areas) return null;

        for(let area of this.areas['all']) {
            if(area.id == id) {
                return area.last_edit;
            }
        }
        return null;
    }

    private findAreaPath(id: number): string {
        if(!this.areas) return null;

        for(let area of this.areas['all']) {
            if(area.id == id) {
                let path = area.path;
                return area.path;
            }
        }
        return null;
    }

    // used to get the user-generated content counts for the current user. will only
    // return non-zero if the area has been fetched by admin_areas
    private findAreaUGCCounts(id: number): any {
        let out = {
            tours: 0,
            locations: 0
        };

        for(let area of this.areas['all']) {
            if(area.id == id) {
                if(area.num_user_tours && area.num_user_tours > 0) {
                    out.tours = area.num_user_tours;
                }
                if(area.num_user_locations && area.num_user_locations > 0) {
                    out.locations = area.num_user_locations;
                }

                break;
            }
        }

        return out;
    }

    // generic error handler for promises
    private handleError(error: any): Promise<any> {
        console.error('-->TraipseData caught an error:', error);
        return Promise.reject(error.message || error);
    }

    // error handler for network calls
    private handleNetworkError(error: any): Promise<any> {
        console.error('--> Network error in TraipseData:', error);
        this.setOffline();

        // we treat this as a "go offline" reason, and then
        // resolve the promise (i.e., don't continue to propagate the error)
        return Promise.resolve('offline');
    }

    // quick deep-copy method that we know will work on the kind of data we have here
    //
    // it's also reputed to be the fastest way to do this, since JSON methods have native
    // implementations...
    private cloneData(data: any) {
        if(!data) return null;
        return JSON.parse(JSON.stringify(data));
    }

}


