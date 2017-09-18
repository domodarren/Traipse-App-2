import { Component } from '@angular/core';
import { NavController, LoadingController } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';
import { TourDetailPage } from '../tour_detail/tour_detail';
import { AccountPage } from '../account/account';

@Component({
    selector: 'page-my_journey',
    templateUrl: 'my_journey.html'
})

export class MyJourney {
    tourClass: string;
    tourData: Array<Object> = [];
    showListHeaders: boolean = false;
    showAchievements: boolean = false;

    initialLoading: any;
    areaLoading: any;
    tourDetailPage: any;
    accountPage: any;

    constructor(
        public navCtrl: NavController, 
        public loadingCtrl: LoadingController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public utils: TraipseUtils
    ) {
        this.tourClass = 'secondary';
        this.tourDetailPage = TourDetailPage;
        this.accountPage = AccountPage;

        this.initialLoading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Requesting location...'
        });
        this.initialLoading.present();

        this.traipseData.getCurrentArea().subscribe(area => {
            if(area) {
                if(this.initialLoading) {
                    this.initialLoading.dismiss();
                    this.initialLoading = null;
                }

                this.areaLoading = this.loadingCtrl.create({
                    spinner: 'dots',
                    content: 'Loading data...'
                });
                this.areaLoading.present();

                this.updateTourData(area);
            }
        });
    }

    private updateTourData(area: Object): void {
        this.traipseData.getToursForArea(area['id']).then(tours => {
            this.tourData = this.utils.calcAllTourStatus(tours, this.traipseData.getVisitedStops());
            this.areaLoading.dismiss();
        });
    }

    viewTourDetails(item: Object) {
        // this 'parent.parent' nav controller path will be the
        // root nav controller (since we're in a tab)
        this.navCtrl.parent.parent.push(this.tourDetailPage, {
            id: item['id']
        });
    }

    showAccount() {
        this.navCtrl.parent.parent.push(this.accountPage);
    }

}
