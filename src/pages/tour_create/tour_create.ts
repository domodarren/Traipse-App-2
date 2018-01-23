import { Component } from '@angular/core';
import { ModalController, NavController, LoadingController } from 'ionic-angular';

import { MapsAPILoader } from '@agm/core';

import { TraipseUser } from '../../traipse-user.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';
import { TraipseGeo } from '../../traipse-geo.service';

import { ModalTourCreate } from '../modal_tour_create/modal_tour_create';
import { AccountPage } from '../account/account';

declare var google: any;

@Component({
    selector: 'page-tour_create',
    templateUrl: 'tour_create.html'
})

//********************************************
export class TourCreate {
    tourClass: any = "secondary";
    
    // various filter chunk toggles
    showDurationFilter: boolean = false;
    showNumStopsFilter: boolean = true;
    showDistanceFilter: boolean = false;
    showDifficultyFilter: boolean = true;
    showOpenFilter: boolean = true;
    showCompletedStopsFilter: boolean = false;

    defaultNumStops: number = 10;
    allowedNumStops: Array<number> = [3,5,10,15,20];
    difficultyRange: Array<number> = [1,2,3,4,5,0];//this is the order they'll show up in the UI

    startFromHere: boolean = true;
    startingAddress: string = '';
    addressError: string = '';

    loggedIn: boolean = false;
    canDoCustomTraipse: boolean = true;

    // TODO: get this from API...
    categoryList: any = [];

    // default filter; will be changed by user controls (and maybe prefs in future?)
    filter: any = {
        categories: [],
        currentlyOpen: false, //true/false toggle
        difficulty: [0], // array of indiviual values from buttons
        duration: {
            min: null,
            max: null
        },
        includeCompletedStops: false, //true/false toggle
        numberOfStops: 10,
        distance: 0 //in miles
    };

    constructor(
        private utils: TraipseUtils,
        private traipseData: TraipseData,
        private navCtrl: NavController,
        private modalCtrl: ModalController,
        private loadingCtrl: LoadingController,
        private mapsLoader: MapsAPILoader,
        private traipseGeo: TraipseGeo,
        private traipseUser: TraipseUser
    ) {
        this.traipseData.getCategories()
            .then((cats) => {
                this.categoryList = cats;
                for(let cat of this.categoryList) {
                    cat.selected = false; // add selected flag; start with nothing selected
                }
            })
            .catch((err) => console.log('problem fetching categories',err));
    }

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => {
            this.loggedIn = status;
        });
        
        // check # of stop options against the minimum size tour we can create,
        // and eliminate any options that won't work
        let area = this.traipseData.getCurrentAreaSync();
        if(area['num_custom_challenges'] == 0) {
            this.canDoCustomTraipse = false;
        } else {
            this.canDoCustomTraipse = true;
        }
        console.log('custom traipse status:',this.canDoCustomTraipse);
        if(!area['min_custom_traipse_locations']) {
            area['min_custom_traipse_locations'] = 1;
        }
        this.allowedNumStops = this.allowedNumStops.filter((elem,idx,array) => {
            return (elem >= area['min_custom_traipse_locations']);
        });

    }

    //figure out matching stops, then show confirmation/refinement modal 
    submit() {
        this.addressError = '';

        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Finding stops'
        });
        loading.present();

        this.getStartPos().then((position) => { 
            console.log('getStartPos reported current pos',position);
            this.gatherResults().then((stops) => {
                let data: any = {
                    startingLocation: position, //TODO: address input
                    locations: stops,
                    categories: this.filter.categories,
                    tourLength: (this.filter.numberOfStops > 0) ? this.filter.numberOfStops : this.defaultNumStops
                };
                if(position['formatted_address']) {
                    data.codedAddress = position['formatted_address'];
                }
                let confirmation = this.modalCtrl.create(ModalTourCreate, data); 
                confirmation.present().then(() => loading.dismiss());
            });
        }).catch((err) => {
            console.log('probably got an address formatting error');
            this.addressError = 'Couldn\'t find that address!';
            loading.dismiss();
        });
    }

    // either gets your current position, or makes a google Geocoder API call
    private getStartPos() {
        return new Promise((resolve,reject) => {
            if(this.startFromHere) {
                this.traipseGeo.getPosition().then((position) => { 
                    resolve(position);
                });
            } else {
                if(this.startingAddress == '') {
                    // no real address provided
                    reject('no_address');
                    return;
                }

                this.mapsLoader.load().then(() => {
                    console.log('google maps lib loaded!');
                    let geocoder = new google.maps.Geocoder();
                    geocoder.geocode({address: this.startingAddress}, (results,status) => {
                        if(status == google.maps.GeocoderStatus.OK) {
                            console.log(results);

                            let coords: any = {
                                coords: {
                                    latitude: results[0].geometry.location.lat,
                                    longitude: results[0].geometry.location.lng
                                },
                                formatted_address: results[0].formatted_address
                            };
                            resolve(coords);
                        } else {
                            console.log('geocoder error: ',results,'--status: ',status);
                            reject('geocoder_error');
                        }
                    });
                });
            }
        });
    }
    // takes the current filter critera and finds matching stops - returns a Promise
    private gatherResults(): Promise<any> {
        return new Promise((resolve,reject) => {
            console.log('custom traipse filter',this.filter);

            let resultStops = [];
            //start with ALL stops in this tour
            this.traipseData.getLocationsForArea(this.traipseData.getCurrentAreaId())
                .then((locations) => {
                    let solvedChallenges = this.traipseData.getSolvedChallenges();
                    for(let loc of locations) {
                        // first check open status; if user is requesting only open stops, we might be able
                        // to throw it out right away, and if not we'll need this to determine which
                        // challenge to check anyway
                        let isOpen = this.utils.isStopOpen(loc);
                        if(!isOpen && this.filter.currentlyOpen) {
                            continue;
                        }

                        // figure out which challenge we should be looking at
                        let challenge: any = null;
                        if(loc.challenges.length == 1) {
                            // only one choice...
                            challenge = loc.challenges[0];

                            // check categories
                            challenge = this.filterChallengeCats(challenge);
                        } else {
                            let foundIsPrimary: boolean = false;

                            for(let chal of loc.challenges) {
                                if(chal.tour_id || chal.tour_id == 0) {
                                    //this is a tour specific challenge and must be skipped
                                    continue;
                                }

                                //if foundIsPrimary already set, we already found a non-interior primary
                                //challenge, which we should keep
                                if(isOpen && chal.interior && !foundIsPrimary) {
                                    challenge = this.filterChallengeCats(chal);
                                    //IFF we didn't get null back, it passed category filters and 
                                    //we check if we need to keep it as a primary as well
                                    if(challenge != null && challenge.primary) {
                                        foundIsPrimary = true;
                                    }
                                }
                                if(!isOpen && chal.interior) {
                                    continue;
                                }
                                if(chal.primary) {
                                    // if we got here, the interior filters didn't skip it so it 
                                    // must be the right one (if categories also match...)
                                    challenge = this.filterChallengeCats(chal);
                                    if(challenge != null) {
                                        foundIsPrimary = true;
                                    }
                                } else {
                                    // store this for now, but we'll also loop through again
                                    // and it might get replaced by a primary challenge
                                    if(!foundIsPrimary) {
                                        challenge = this.filterChallengeCats(chal);
                                    }
                                }
                            }
                        }
                        if(challenge == null) {
                            //console.log('PROBLEM finding a working challenge for stop',loc.id,'when trying to make a tour! skipping it...');
                            continue;
                        }

                        // skip it if only uncompleted stops is requested, and we've done this one
                        if(solvedChallenges.indexOf(challenge.id) > -1 && !this.filter.includeCompletedStops) {
                            continue;
                        }

                        // skip this stop if challenge difficulty is outside requested range
                        if(this.filter.difficulty.indexOf(0) == -1 && this.filter.difficulty.length > 0) {
                            let minFilter = Math.min(...this.filter.difficulty);
                            let maxFilter = Math.max(...this.filter.difficulty);
                            if( minFilter > challenge.difficulty ) {
                                continue;
                            }
                            if( maxFilter < challenge.difficulty ) {
                                continue;
                            }
                        }

                        // we've passed all the (implemented) filters, so keep this stop
                        resultStops.push(loc);
                    }

                    resolve(resultStops);
                })
                .catch((err) => {
                    console.log('error getting locations!',err);
                    reject(err);
                });
        });
    }

    private filterChallengeCats(challenge: any): any {
        if(this.filter.categories.length > 0) {
            let catMatch = false;
            for(let c of this.filter.categories) {
                if(challenge.categories.indexOf(c) > -1) {
                    catMatch = true;
                    break;
                }
            }

            if(!catMatch) {
                challenge = null; //no match, so clear it out
            }
        } 

        return challenge;
    }

    //*****************
    doStartFromHere() {
        this.startFromHere = true;
        console.log(this.startFromHere);
    }

    doStartFromAddress() {
        this.startFromHere = false;
        console.log(this.startFromHere);
    }

    toggleCategory(category) {
        let idx = this.filter.categories.indexOf(category.id);
        if(idx != -1) {
            this.filter.categories.splice(idx,1);
            category.selected = false;
        } else {
            this.filter.categories.push(category.id);
            category.selected = true;
        }
    }

    //*****************
    toggleCurrentlyOpen() {
        this.filter.currentlyOpen = !this.filter.currentlyOpen;
    }

    //*****************
    editDifficulty() {
        this.filter.difficulty.min = 1;
        this.filter.difficulty.max = 3;
    }

    //*****************
    resetDifficulty() {
        this.filter.difficulty.min = null;
        this.filter.difficulty.max = null;
    }

    //*****************
    editDistance() {
        this.filter.distance = 2;
    }

    //*****************
    resetDistance() {
        this.filter.distance = 0;
    }

    //*****************
    editDuration() {
        this.filter.duration.min = 15;
        this.filter.duration.max = 90;
    }

    //*****************
    resetDuration() {
        this.filter.duration.min = null;
        this.filter.duration.max = null;
    }

    //*****************
    setNumStops(num) {
        this.filter.numberOfStops = num;
    }

    toggleDifficulty(num) {
        if(num == 0) {
            // clear everything else
            this.filter.difficulty = [0];
        } else {
            let idx;
            
            // make sure 0 (any) is removed from the array
            idx = this.filter.difficulty.indexOf(0);
            if(idx > -1) {
                this.filter.difficulty.splice(idx,1);
            }

            // update other values
            idx = this.filter.difficulty.indexOf(num);
            let min = Math.min(...this.filter.difficulty);
            let max = Math.max(...this.filter.difficulty);
            // fill in for NaN values...
            if(isNaN(min) || !isFinite(min)) min = num;
            if(isNaN(max) || !isFinite(max)) max = num;

            console.log(min,max);

            if(idx != -1) {
                //this.filter.difficulty.splice(idx,1);
                if(num >= min && (max-num > num-min)) {
                    min = num;
                } else if(num <= max && (max-num < num-min)) {
                    max = num;
                } else if(max-num == num-min) {
                    //assume high side
                    min = num+1;
                }
            } else {
                //this.filter.difficulty.push(num);
                if(num > max) { 
                    max = num;
                } else if(num < min) {
                    min = num;
                } else {
                    if(max-num < num-min) {
                        max = num;
                    } else {
                        min = num;
                    }
                } 
            }
            
            // we want the array to run from min to max (inclusive), so clear and fill in 
            // missing vals
            this.filter.difficulty = [];
            for(let i=min; i <= max; i++) {
                this.filter.difficulty.push(i);
            }
        }
    }

    //*****************
    resetNumberOfStops() {
        this.filter.numberOfStops = this.defaultNumStops;
    }

    //*****************
    toggleIncludeCompletedStops() {
        this.filter.includeCompletedStops = !this.filter.includeCompletedStops;
    }

    showAccount() {
        this.navCtrl.parent.parent.push(AccountPage);
    }
}
