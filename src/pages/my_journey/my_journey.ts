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
    loggedIn: boolean = true;

    loading: any;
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

        this.traipseData.getCurrentArea().subscribe(area => {
            if(area) {
                this.loading = this.loadingCtrl.create({
                    spinner: 'dots',
                    content: 'Loading data...'
                });
                this.loading.present();

                this.updateTourData(area);
            }
        });
	}

    ionViewWillEnter() {
        this.loggedIn = this.traipseUser.isLoggedIn();
    }

    private updateTourData(area: Object): void {
        this.traipseData.getToursForArea(area['id']).then(tours => {
            this.tourData = tours;
            this.loading.dismiss();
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
