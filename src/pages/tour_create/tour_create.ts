import { Component } from '@angular/core';
import { ModalController, NavController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

import { ModalTourCreate } from '../modal_tour_create/modal_tour_create';

@Component({
    selector: 'page-tour_create',
    templateUrl: 'tour_create.html'
})

//********************************************
export class TourCreate {
    tourClass: any = "secondary";

    tourData = [];

    // TODO: get this from API...
    categoryList: any = [
        {id:1, label: 'Foodie'},
        {id:2, label: 'Historical'},
        {id:3, label: 'Restaurant'},
        {id:4, label: 'Store'},
        {id:5, label: 'Landmark'},
    ];
    categoryClasses: any = {};
    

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
        numberOfStops: 8, 
        distance: 0 //in miles
    };

    constructor(
        private utils: TraipseUtils,
        private navCtrl: NavController,
        private modalCtrl: ModalController
    ) {
    }

    //*****************
    submit() {
        //show confirmation/refinement modal
        let confirmation = this.modalCtrl.create(ModalTourCreate); //, {} add data in real function call
        confirmation.present();
    }

    //*****************
    toggleCategory(category) {
        let idx = this.filter.categories.indexOf(category.id);
        if(idx != -1) {
            this.filter.categories.splice(idx,1);
            this.categoryClasses[category.id] = "";
        } else {
            this.filter.categories.push(category.id);
            this.categoryClasses[category.id] = "active";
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
