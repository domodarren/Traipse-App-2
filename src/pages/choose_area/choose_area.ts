import { Component } from '@angular/core';
import { ModalController, NavController, NavParams } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

import { ModalAreaMissing } from '../modal_area_missing/modal_area_missing';

@Component({
    selector: 'page-choose_area',
    templateUrl: 'choose_area.html'
})

export class ChooseAreaPage {
    areas: Array<Object>;

    currentArea: string = '';
    searchTerm: string = '';
    hasSearchQuery: boolean = false;

    hideBackButton: boolean = true;

    constructor(
        public navCtrl: NavController,
        public modalCtrl: ModalController,
        public navParams: NavParams,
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
            this.areas = data['all'];
            console.log(this.areas);
        });
    }

    onChangeSearch(term) {
        if (!this.searchTerm) {
            this.hasSearchQuery = (this.searchTerm) ? true : false;
            this.areas = [];
            return;
        }

        //fake search for now
        setTimeout(() => {
            this.hasSearchQuery = (this.searchTerm) ? true : false;
            this.areas = [];

            if (this.hasSearchQuery) {
                for (let i = 0; i < 10; i++) {
                    this.areas.push({
                        title: this.searchTerm + ' area ' + (this.areas.length + 1),
                        tourQuantity: (Math.random() > .5) ? Math.floor(Math.random() * 20) + 1 : 0
                    });
                }
            }
        }, 500);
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
        if (item.num_tours == 0) {
            let myModal = this.modalCtrl.create(ModalAreaMissing, item);
            myModal.present();
        } else {
            this.traipseData.setCurrentArea(item.id);
            this.navCtrl.pop();
        }
    }
}
