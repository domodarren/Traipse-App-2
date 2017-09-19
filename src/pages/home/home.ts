import { Component } from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';

import { SplashScreen } from '@ionic-native/splash-screen';

//tab content
import { MyJourney } from '../my_journey/my_journey';
import { NearMe } from '../near_me/near_me';
import { ChooseAreaPage } from '../choose_area/choose_area';
import { AccountPage } from '../account/account';
import { IntroPage } from '../intro/intro';

@Component({
    selector: 'page-home',
    templateUrl: 'home.html'
})

export class HomePage {
    tabMyJourney: any;
    tabNearMe: any;
    chooseAreaPage: any;
    accountPage: any;
    introPage: any;

    currentArea: string;
    currentAreaId: number;

    constructor(
        public navCtrl: NavController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public platform: Platform,
        public splashScreen: SplashScreen
    ) {
        this.tabMyJourney = MyJourney;
        this.tabNearMe = NearMe;
        this.chooseAreaPage = ChooseAreaPage;
        this.accountPage = AccountPage;
        this.introPage = IntroPage;

        this.currentArea = '';
        
        //start initial load of user data
        platform.ready().then(() => {
            //this.splashScreen.hide();
            this.traipseData
                .loadData()
                .then(() => {
                    this.runAreaInit();
                })
                .catch((e) => {
                    console.log('error loading player data; may cause weird results...:',e);
                    this.runAreaInit();
                });
            });

    }

    runAreaInit() {
        this.traipseData.getAreas().then(data => {
            if(data['near'] && data['near'].length > 0) {
                console.log('found NEAR area:',data['near'][0]);
                this.traipseData.setCurrentArea(data['near'][0].id);
            } else {
                this.chooseArea();
            }
        });
    }

    // ionic's function that will fire when the view loads
    ionViewDidLoad() {
        if(!this.traipseData.getSlideshowSeen()) {
            this.navCtrl.push(this.introPage);
        }

        // this observable subscription maintains the current area
        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('got area from observable', area);
            if(area !== null) {
                this.currentArea = area['name'];
                this.currentAreaId = area['id'];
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
