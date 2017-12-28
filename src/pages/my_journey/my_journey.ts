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

    hasCustomTours: boolean = false;
    customTours: any;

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

        this.traipseData.getTabActivity().subscribe((message) => {
            if(message == 'updateMyJourney') {
                this.runTabVisibleUpdates();
            }
        }, (err) => {
            console.log('some tab message bus error...',err);
        });
    }

    private updateTourData(area: Object): void {
        this.traipseData.getToursForArea(area['id']).then((tours) => {
            this.utils.calcAllTourStatus(tours, this.traipseData).then((updatedTours) => {
                this.tourData = updatedTours;
                console.log('calculated tour status',updatedTours);

                //TODO: I'm pretty sure this is wildly inefficient ATM...
                for(let tour of this.tourData) {
                    this.utils.calcTourScoreFromId(tour['id'], this.traipseData).then((score) => {
                        tour['score'] = score;

                        /*
                        if(this.areaLoading) {
                            this.areaLoading.dismiss();
                        }
                         */
                    });
                }
            });
        });
    }

    ionViewDidLoad() {
        this.traipseData.getCurrentArea().subscribe(area => {
            if(area) {
                if(area['id'] == -1) {
                    if(this.initialLoading) {
                        this.initialLoading.dismiss();
                        this.initialLoading = null;
                    }
                    return;
                }

                if(this.traipseData.getSlideshowSeen()) {
                    this.areaLoading = this.loadingCtrl.create({
                        spinner: 'dots',
                        content: 'Loading data'
                    });
                    this.areaLoading.present();

                    if(this.initialLoading) {
                        this.initialLoading.dismiss();
                        this.initialLoading = null;
                    }
                }

                this.updateTourData(area);
            }

            this.traipseUser.isLoggedIn().then((status) => {
                this.loggedIn = status;
                this.traipseData.getAllCustomTraipse().then((customTours) => {
                    if(customTours && customTours.length > 0) {
                        this.utils.calcAllTourStatus(customTours, this.traipseData).then((updatedTours) => {
                            this.customTours = updatedTours;

                            console.log('calculated custom tour status',updatedTours);
                            this.hasCustomTours = true;
            
                            //TODO: implement a score calculator for custom tours
                            /*
                            for(let tour of this.customTours) {
                                this.utils.calcTourScoreFromId(tour['id'], this.traipseData).then((score) => {
                                    tour['score'] = score;
            
                                });
                            }
                             */
                            if(this.areaLoading) {
                                this.areaLoading.dismiss();
                            }
                        }).catch((err) => {
                            console.log('error in custom tour status calculation: '+err);
                        });
                    } else {
                        if(this.areaLoading) {
                            this.areaLoading.dismiss();
                        }
                    }
                });
            });
        });
    }

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => { 
            this.loggedIn = status;
            this.updateCustomTours();
        });
    }

    private updateCustomTours() {
        console.log('in updateCustomTours');
        if(this.hasCustomTours) { //only do this if we've already establised that they're available
            this.traipseData.getAllCustomTraipse().then((customTours) => {
                if(customTours && customTours.length > 0) {
                    this.utils.calcAllTourStatus(customTours, this.traipseData).then((updatedTours) => {
                        this.customTours = updatedTours;

                        console.log('calculated custom tour status',updatedTours);
                    }).catch((err) => {
                        console.log('error in custom tour status calculation: '+err);
                    });
                } else {
                    this.customTours = [];
                    console.log('no tours in updateCustomTours!');
                }
            });
        } else {
            console.log('view reports no custom tours!');
        }
    }

    // will be called from the parent tabs view IF this tab is the selected tab when the paren't
    // ionViewWillEnter is called (our ionViewWillEnter doesn't get called in this case)
    runTabVisibleUpdates() {
        console.log('myJourney going to run tabVisibleUpdates');
        //...actually just run ionViewWillEnter in this case, that's really all we need
        this.ionViewWillEnter();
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

    viewCustomTourDetails(item: Object) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading custom tour'
        });
        loading.present();

        // this 'parent.parent' nav controller path will be the
        // root nav controller (since we're in a tab)
        this.navCtrl.parent.parent.push(TourDetailPage, {
            customId: item['id']
        }).then(() => loading.dismiss());
    }

    showAccount() {
        this.navCtrl.parent.parent.push(AccountPage);
    }

}
