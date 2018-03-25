import { Component } from '@angular/core';
import { ModalController, NavController, NavParams, Platform } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

import { ModalAreaMissing } from '../modal_area_missing/modal_area_missing';
import { AreaDetailPage } from '../area_detail/area_detail';

@Component({
    selector: 'page-choose_area',
    templateUrl: 'choose_area.html'
})

export class ChooseAreaPage {
    pageName: string = "ChooseAreaPage";

    areas: any;
    allAreas: any;

    currentArea: string = '';
    currentAreaData: any = null;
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
            
            // fix up counts based on admin status
            for(let area of this.allAreas) {
                console.log(area);
                if(this.traipseData.isAdmin()) {
                    area.num_active_tours = area.num_tours;
                }
                if(typeof area.num_active_tours == 'undefined') {
                    area.num_active_tours = area.num_tours;
                }
            }

            // copy master area list in
            this.areas = this.filterAreas(null);
            console.log(this.areas);

            let cAreaId = this.traipseData.getCurrentAreaId();
            if(cAreaId || cAreaId === 0) {
                for(let area of this.allAreas) {
                    if(area.id == cAreaId) {
                        this.currentAreaData = area;
                        break;
                    }
                }
            }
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
            /*
            let loading = this.loadingCtrl.create({
                spinner: 'dots',
                content: 'Loading area'
            });
            loading.present();
            this.traipseData.setCurrentArea(item.id);
            this.navCtrl.pop().then(() => loading.dismiss());
             */

            this.navCtrl.push(AreaDetailPage, {
                area: item,
                hideLoadArea: false
            });
        }
    }

    showAreaDetails() {
        this.navCtrl.push(AreaDetailPage, {
            area: this.currentAreaData,
            hideLoadArea: true
        });
    }

    private filterAreas(term: string) {
        let areas = JSON.parse(JSON.stringify(this.allAreas));
        if(!term) { 
            term = ".*";
        }

        // filter
        let output = [];
        let exp = new RegExp(term, "i");
        for(let i=0; i<areas.length; i++) {
            let matches = areas[i].name.match(exp);
            if(matches != null && areas[i].id != this.traipseData.getCurrentAreaId()) {
                output.push(areas[i]);
            }
        }

        return output;
    }

}
