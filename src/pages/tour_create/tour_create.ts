import { Component } from '@angular/core';
import { ModalController, NavController, LoadingController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseData } from '../../traipse-data.service';

import { ModalTourCreate } from '../modal_tour_create/modal_tour_create';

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

    tourData = [];

    // TODO: get this from API...
    categoryList: any = [];

    // default filter; will be changed by user controls (and maybe prefs in future?)
    filter: any = {
        categories: [],
        currentlyOpen: false, //true/false toggle
        difficulty: {
            min: null, //null if not set, otherwise 1-5
            max: null
        },
        duration: {
            min: null,
            max: null
        },
        includeCompletedStops: false, //true/false toggle
        numberOfStops: 0,
        distance: 0 //in miles
    };

    constructor(
        private utils: TraipseUtils,
        private traipseData: TraipseData,
        private navCtrl: NavController,
        private modalCtrl: ModalController,
        private loadingCtrl: LoadingController
    ) {
        this.traipseData.getCategories()
            .then((cats) => {
                this.categoryList = cats;
                for(let cat of this.categoryList) {
                    cat.selected = true; // add selected flag; start with everything selected
                    this.filter.categories.push(cat.id);
                }
            })
            .catch((err) => console.log('problem fetching categories',err));
    }

    ionViewDidLoad() {
    }

    //figure out matching stops, then show confirmation/refinement modal 
    submit() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Finding stops'
        });
        loading.present();

        this.gatherResults().then((stops) => {
            let data = {
                locations: stops,
                tourLength: this.filter.numberOfStops
            };
            let confirmation = this.modalCtrl.create(ModalTourCreate, data); //, {} add data in real function call
            confirmation.present().then(() => loading.dismiss());
        });
    }

    // takes the current filter critera and finds matching stops - returns a Promise
    private gatherResults(): Promise<any> {
        return new Promise((resolve,reject) => {
        });
    }

    //*****************
    toggleCategory(category) {
        let idx = this.filter.categories.indexOf(category.id);
        if(idx != -1) {
            this.filter.categories.splice(idx,1);
            category.selected = false;
        } else {
            this.filter.categories.push(category.id);
            category.selected = true;
        }
        console.log('toggled category, now',category);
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
    editNumberOfStops() {
        this.filter.numberOfStops = 10;
    }

    //*****************
    resetNumberOfStops() {
        this.filter.numberOfStops = 0;
    }

    //*****************
    toggleIncludeCompletedStops() {
        this.filter.includeCompletedStops = !this.filter.includeCompletedStops;
    }

}
