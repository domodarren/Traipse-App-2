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
    pageName: string = "MyJourney";

    tourClass: string;
    tourData: Array<Object> = [];
    showListHeaders: boolean = false;
    showAchievements: boolean = false;

    initialLoading: any = null;
    areaLoading: any = null;
    tourDetailPage: any;
    accountPage: any;

    loggedIn: boolean = false;

    constructor(
        public navCtrl: NavController, 
        public loadingCtrl: LoadingController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public utils: TraipseUtils
    ) {
        this.tourClass = 'secondary';

        if(this.traipseData.getSlideshowSeen()) {
            this.initialLoading = this.loadingCtrl.create({
                spinner: 'dots',
                content: 'Requesting location'
            });
            this.initialLoading.present();
        }
    }

    private updateTourData(area: Object): void {
        this.traipseData.getToursForArea(area['id']).then((tours) => {
            this.utils.calcAllTourStatus(tours, this.traipseData).then((updatedTours) => {
                this.tourData = updatedTours;
                console.log('calculated tour status',updatedTours);
                if(this.areaLoading) {
                    this.areaLoading.dismiss();
                }

                for(let tour of this.tourData) {
                    this.utils.calcTourScoreFromId(tour['id'], this.traipseData).then((score) => {
                        tour['score'] = score;
                    });
                }
            });
        });
    }

    ionViewDidLoad() {
        this.traipseData.getCurrentArea().subscribe(area => {
            if(area) {
                if(this.initialLoading) {
                    this.initialLoading.dismiss();
                    this.initialLoading = null;
                }
                if(area['id'] == -1) {
                    return;
                }

                if(this.traipseData.getSlideshowSeen()) {
                    this.areaLoading = this.loadingCtrl.create({
                        spinner: 'dots',
                        content: 'Loading data'
                    });
                    this.areaLoading.present();
                }

                this.updateTourData(area);
            }
            this.traipseUser.isLoggedIn().then((status) => this.loggedIn = status);
        });
    }

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => this.loggedIn = status);
    }

    viewTourDetails(item: Object) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading tour'
        });
        loading.present();

        // this 'parent.parent' nav controller path will be the
        // root nav controller (since we're in a tab)
        this.navCtrl.parent.parent.push(TourDetailPage, {
            id: item['id']
        }).then(() => loading.dismiss());
    }

    showAccount() {
        this.navCtrl.parent.parent.push(AccountPage);
    }

}
