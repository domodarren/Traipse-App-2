import { Component } from '@angular/core';
import { NavController, LoadingController } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';
import { TourDetailPage } from '../tour_detail/tour_detail';
import { TourPage } from '../tour/tour';
import { AccountPage } from '../account/account';

declare var window: any;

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
    //areaLoading: any = null;
    tourDetailPage: any;
    tourPage: any;
    accountPage: any;

    loggedIn: boolean = false;

    hasCustomTours: boolean = false;
    customTours: any;

    currentAreaId: number = -1;

    constructor(
        public navCtrl: NavController, 
        public loadingCtrl: LoadingController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public utils: TraipseUtils
    ) {
        window.pushArea = this.traipseData.pushCurrentArea;

        this.tourClass = 'secondary';
        this.tourPage = TourPage;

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
            } else if(message == 'reloadTourData' && this.currentAreaId > -1) {
                this.updateTourData(this.currentAreaId);
            } 
        }, (err) => {
            console.log('some tab message bus error...',err);
        });
    }

    private updateTourData(areaId: number): void {
        let tourLoading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading data'
        });
        tourLoading.present();

        this.traipseData.clearCompletedTours();

        this.traipseData.getToursForArea(areaId).then((tours) => {
            this.utils.calcAllTourStatus(tours, this.traipseData).then((updatedTours) => {
                this.tourData = updatedTours;
                console.log('calculated tour status',updatedTours);
                console.log('completed list',this.traipseData.getCompletedTours());

                //TODO: I'm pretty sure this is wildly inefficient ATM...
                let pArr = [];
                for(let tour of this.tourData) {
                    pArr.push(this.utils.calcTourScoreFromId(tour['id'], this.traipseData).then((score) => {
                        tour['score'] = score;
                    }));
                }

                Promise.all(pArr).then(() => {
                    tourLoading.dismiss();
                    this.checkForInProgressTour();
                }).catch((e) => tourLoading.dismiss());
            });
        });
    }

    ionViewDidLoad() {
        this.traipseData.getCurrentArea().subscribe(area => {
            console.log('my_journey getCurrentArea:',area);
            if(area) {
                if(area['id'] == -1) {
                    if(this.initialLoading) {
                        this.initialLoading.dismiss();
                        this.initialLoading = null;
                    }
                    return;
                }

                if(this.traipseData.getSlideshowSeen()) {
                    if(this.initialLoading) {
                        this.initialLoading.dismiss();
                        this.initialLoading = null;
                    }
                }

                this.currentAreaId = area['id'];
                this.updateTourData(this.currentAreaId);
            }


            this.traipseUser.isLoggedIn().then((status) => {
                this.loggedIn = status;
                this.updateCustomTours();
                /*
                this.traipseData.getAllCustomTraipse(this.currentAreaId).then((customTours) => {
                    if(customTours && customTours.length > 0) {
                        this.utils.calcAllTourStatus(customTours, this.traipseData).then((updatedTours) => {
                            this.customTours = updatedTours;

                            console.log('calculated custom tour status',updatedTours);
                            this.hasCustomTours = true;
            
                            //TODO: implement a score calculator for custom tours
                //for(let tour of this.customTours) {
                //this.utils.calcTourScoreFromId(tour['id'], this.traipseData).then((score) => {
                //tour['score'] = score;
                //
                //});
                //}
                            
                            customTraipseLoading.dismiss();
                        }).catch((err) => {
                            console.log('error in custom tour status calculation: '+err);
                        });
                    } else {
                        customTraipseLoading.dismiss();
                    }
                });
                 */
            });
        });
    }

    ionViewWillEnter() {
        this.traipseUser.isLoggedIn().then((status) => { 
            this.loggedIn = status;
            this.updateCustomTours();
        });
    }

    checkForInProgressTour() {
        let progressData = this.traipseData.getCurrentTour();

        // three hours ago in ms
        let ageThreshold = (new Date().getTime())-(3*60*60*1000);

        if(progressData['tourId'] !== null && progressData['timestamp'] > ageThreshold) {
            this.openTourDirectly(progressData);
        } else {
            // remove any in-progress tour data - either there's nothing valid here or it's expired 
            this.traipseData.clearCurrentTour();
        }
    }

    private updateCustomTours() {
        console.log('in updateCustomTours');

        let customTraipseLoading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading data'
        });

        customTraipseLoading.present();
        this.traipseData.getAllCustomTraipse(this.currentAreaId).then((customTours) => {
            if(customTours && customTours.length > 0) {
                this.hasCustomTours = true;

                this.utils.calcAllTourStatus(customTours, this.traipseData).then((updatedTours) => {
                    this.customTours = updatedTours;

                    console.log('calculated custom tour status',updatedTours);

                    customTraipseLoading.dismiss();
                }).catch((err) => {
                    console.log('error in custom tour status calculation: '+err);

                    this.hasCustomTours = false;
                    customTraipseLoading.dismiss();
                });
            } else {
                customTraipseLoading.dismiss();
                this.customTours = [];
                this.hasCustomTours = false;
                console.log('no tours in updateCustomTours!');
            }
        });
    }

    // will be called from the parent tabs view IF this tab is the selected tab when the paren't
    // ionViewWillEnter is called (our ionViewWillEnter doesn't get called in this case)
    runTabVisibleUpdates() {
        console.log('myJourney going to run tabVisibleUpdates');
        //...actually just run ionViewWillEnter in this case, that's really all we need
        this.ionViewWillEnter();
    }

    openTourDirectly(progressData: Object) {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Loading tour'
        });
        
        let data = {
        };
        if(progressData['custom']) {
            data['customId'] = progressData['tourId'];
        } else {
            data['id'] = progressData['tourId'];
        }

        this.navCtrl.parent.parent.push(this.tourPage, data).then(() => loading.dismiss());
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
