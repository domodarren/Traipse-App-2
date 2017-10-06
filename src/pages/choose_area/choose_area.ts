import { Component } from '@angular/core';
import { ModalController, NavController, NavParams, Platform } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

import { ModalAreaMissing } from '../modal_area_missing/modal_area_missing';

@Component({
    selector: 'page-choose_area',
    templateUrl: 'choose_area.html'
})

export class ChooseAreaPage {
    areas: any;
    allAreas: any;

    currentArea: string = '';
    searchTerm: string = '';
    hasSearchQuery: boolean = false;
    showSearch: boolean = false;

    hideBackButton: boolean = true;

    constructor(
        public navCtrl: NavController,
        public modalCtrl: ModalController,
        public navParams: NavParams,
        public platform: Platform,
        public traipseData: TraipseData
    ) {
        if(navParams.get('hideBack') === false) {
            this.hideBackButton = false;
        }
        if(navParams.get('currentArea')) {
            this.currentArea = navParams.get('currentArea');
        }

        console.log(this.hideBackButton);
        console.log(this.currentArea);
    }

    ionViewDidLoad() {
        this.traipseData.getAreas().then(data => {
            this.allAreas = data['all'];
            // copy master area list in
            this.areas = this.filterAreas(null);
            console.log(this.areas);
        });
    }

    onChangeSearch() {
        if (!this.searchTerm) {
            this.hasSearchQuery = false;
        }

        this.areas = this.filterAreas(this.searchTerm);
    }

    //*****************
    loadMoreAreas(infiniteScroll) {
        //only do the fake load if we have a search term
        if (!this.searchTerm) {
            infiniteScroll.complete();
            return;
        }

        //TODO: retrieve results...
        infiniteScroll.complete();
    }

    //*****************
    chooseArea(item) {
        //show modal
        if(item.num_tours == 0) {
            return;
            //let myModal = this.modalCtrl.create(ModalAreaMissing, item);
            //myModal.present();
        } else {
            this.traipseData.setCurrentArea(item.id);
            this.navCtrl.pop();
        }
    }

    private filterAreas(term: string) {
        let areas = JSON.parse(JSON.stringify(this.allAreas));
        if(!term) return areas;

        // filter
        let output = [];
        let exp = new RegExp(term, "i");
        for(let i=0; i<areas.length; i++) {
            let matches = areas[i].name.match(exp);
            if(matches != null) {
                output.push(areas[i]);
            }
        }

        return output;
    }

}
