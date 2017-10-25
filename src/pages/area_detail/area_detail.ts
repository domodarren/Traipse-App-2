import { Component } from '@angular/core';
import { NavController, NavParams, Platform, LoadingController } from 'ionic-angular';
import { InAppBrowser } from '@ionic-native/in-app-browser';

import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';

import { ChooseAreaPage } from '../choose_area/choose_area';

@Component({
    selector: 'page-area_detail',
    templateUrl: 'area_detail.html'
})

export class AreaDetailPage {
    pageName: string = "AreaDetailPage";

    area: any;
    hideLoadArea: true;

    areaImage: string = null;

    constructor(
        public navCtrl: NavController, 
        public navParams: NavParams,
        public traipseData: TraipseData, 
        public traipseUser: TraipseUser, 
        public utils: TraipseUtils,
        public platform: Platform,
        public loadingCtrl: LoadingController, 
        private iab: InAppBrowser
    ) {
        this.area = navParams.get('area');
        this.hideLoadArea = navParams.get('hideLoadArea');

        this.utils.loadImgViaCache(this.area.intro_image).then((path) => this.areaImage = path);
    }

    ionViewWillEnter() {
    }

    // load the data
    loadArea() {
        let areaId: number = this.area.id;
        console.log('loading area',areaId);
        
        // remove this page AND the ChooseArea page
        this.navCtrl.remove(this.navCtrl.length()-2,2).then(() => {
            this.traipseData.setCurrentArea(areaId);
        });
    }

    openAreaUrl() {
        this.iab.create(this.area.url,'_system');
    }
}
