import { Component } from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';

//tab content
import { MyJourney } from '../my_journey/my_journey';
import { NearMe } from '../near_me/near_me';
import { ChooseAreaPage } from '../choose_area/choose_area';
import { AccountPage } from '../account/account';

@Component({
    selector: 'page-home',
    templateUrl: 'home.html'
})

export class HomePage {
    tabMyJourney: any;
    tabNearMe: any;
    chooseAreaPage: any;
    accountPage: any;

    currentArea: string;
    currentAreaId: number;

    constructor(
        public navCtrl: NavController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public platform: Platform
    ) {
        this.tabMyJourney = MyJourney;
        this.tabNearMe = NearMe;
        this.chooseAreaPage = ChooseAreaPage;
        this.accountPage = AccountPage;

        this.currentArea = '';
    }

    // ionic's function that will fire when the view loads
    ionViewDidLoad() {
        this.traipseData.getAreas().then(data => {
            if(data['near'] && data['near'].length > 0) {
                console.log('found NEAR area:',data['near'][0]);
                this.traipseData.setCurrentArea(data['near'][0].id);
            } else {
                this.chooseArea();
            }
        });

        // this observable subscription maintains the current area
        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('got area from observable', area);
            if(area !== null) {
                this.currentArea = area['name'];
                this.currentAreaId = area['id'];

                // load user data - will silently do nothing if not logged in
                // if we're waiting to be logged in, it should work by now
                this.traipseData
                    .loadData()
                    .then(() => console.log('player data load'))
                    .catch((e) => console.log('data load failed',e));
            }
        });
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
