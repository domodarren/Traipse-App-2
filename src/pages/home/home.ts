import { Component } from '@angular/core';
import { App, NavController } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

//tab content
import { MyJourney } from '../my_journey/my_journey';
import { NearMe } from '../near_me/near_me';
import { ChooseAreaPage } from '../choose_area/choose_area';

@Component({
    selector: 'page-home',
    templateUrl: 'home.html'
})

export class HomePage {
    tabMyJourney: any;
    tabNearMe: any;
    chooseAreaPage: any;
    currentArea: string;
    currentAreaId: number;

    constructor(
        public navCtrl: NavController, 
        public traipseData: TraipseData
    ) {
        this.tabMyJourney = MyJourney;
        this.tabNearMe = NearMe;
        this.chooseAreaPage = ChooseAreaPage;

        this.currentArea = '';
    }

    // ionic's function that will fire when the view loads
    ionViewDidLoad() {
        this.traipseData.getAreas().then(data => {
            // test that the data is coming back OK
            this.traipseData.setCurrentArea(data['all'][0].id);

            this.currentArea = data['all'][0].name;
            this.currentAreaId = data['all'][0].id;
        });
    }

    ionViewWillEnter() {
        let area = this.traipseData.getCurrentArea();
        console.log(area);
        if(!area) return;
        this.currentArea = area['name'];
        this.currentAreaId = area['id'];
    }

    chooseArea() {
        this.navCtrl.push(this.chooseAreaPage, {
            hideBack: false,
            currentArea: this.currentArea
        });
    }

    public setArea(areaId: number, areaName: string): void {
        this.currentAreaId = areaId;
        this.currentArea = areaName;
    }
}
