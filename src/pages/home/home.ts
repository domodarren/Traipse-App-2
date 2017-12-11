import { Component, ViewChild } from '@angular/core';
import { App, AlertController, NavController, LoadingController, Platform, Tabs, Tab } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';
import { TraipseUser } from '../../traipse-user.service';

import { SplashScreen } from '@ionic-native/splash-screen';
import { Diagnostic } from '@ionic-native/diagnostic';
import { GoogleAnalytics } from '@ionic-native/google-analytics';
import { Firebase } from '@ionic-native/firebase';

//tab content
import { MyJourney } from '../my_journey/my_journey';
import { NearMe } from '../near_me/near_me';
import { TourCreate } from '../tour_create/tour_create';
import { ChooseAreaPage } from '../choose_area/choose_area';
import { AccountPage } from '../account/account';
import { IntroPage } from '../intro/intro';
import { TermsPage } from '../terms/terms';

@Component({
    selector: 'page-home',
    templateUrl: 'home.html'
})

export class HomePage {
    pageName: string = "HomePage";

    tabMyJourney: any;
    tabNearMe: any;
    tabTourCreate: any;
    chooseAreaPage: any;
    accountPage: any;
    introPage: any;
    termsPage: any;
    areaInitRun: boolean = false;

    currentArea: string;
    currentAreaId: number;
    areaData: any = null;

    loggedIn: boolean = false;

    firebaseToken: string;

    @ViewChild('homeTabs') homeTabs: Tabs;

    constructor(
        public navCtrl: NavController, 
        public loadingCtrl: LoadingController, 
        public traipseData: TraipseData,
        public traipseUser: TraipseUser,
        public platform: Platform,
        public splashScreen: SplashScreen,
        public alertCtrl: AlertController,
        private ga: GoogleAnalytics,
        private firebase: Firebase,
        private diag: Diagnostic,
        private app: App
    ) {
        this.tabMyJourney = MyJourney;
        this.tabNearMe = NearMe;
        this.tabTourCreate = TourCreate;
        this.chooseAreaPage = ChooseAreaPage;
        this.accountPage = AccountPage;
        this.introPage = IntroPage;
        this.termsPage = TermsPage;

        this.currentArea = '';

        // set up GA tracking on all nav changes
        this.app.viewDidEnter.subscribe((ev) => {
            if(ev.component.name.indexOf("LoadingCmp") == -1 
                && ev.component.name.indexOf("AlertCmp") == -1) {
                if(!(ev.instance.navCtrl instanceof Tab)) {
                    console.log('view entered',ev);
                    let name;
                    if(ev.instance.pageName) {
                        name = ev.instance.pageName;
                    } else {
                        console.log('warn: no pageName!');
                        name = ev.component.name;
                    }
                    console.log('--->name:',name);

                    this.ga.trackView(name);
                } 
            }
        });

        //start initial load of user data
        platform.ready().then(() => {
            this.diag
                .isLocationEnabled()
                .then((status) => { 
                    if(!status) {
                        this.noLocationSvcAlert();
                    } else {
                        this.postDiagnostic();
                    }
                })
                .catch((err) => {
                    // assume this failed because the plugin isn't available, so continue anyway...
                    console.log('problem checking location services, continuing...',err);
                    this.postDiagnostic();
                });

        });

    }

    private postDiagnostic() {
        this.traipseData
            .loadData()
            .then((loginStatus) => {
                this.runAreaInit();
            })
            .catch((e) => {
                console.log('error loading player data; may cause weird results...:',e);
                this.runAreaInit();
            });
    }

    private pushRegistration() {
        // do nothing if in desktop browser
        if(!this.platform.is('cordova')) {
            console.log('not on a device, skipping push setup');
            return;
        }

        if(this.platform.is('ios')) {
            this.firebase.grantPermission()
                .then(() => this.finishPushSetup())
                .catch((err) => console.log('--->>firebase permissions failed!'));
        } else {
            this.firebase.grantPermission();
            this.finishPushSetup();
        }
    }

    private finishPushSetup() {
        this.firebase.hasPermission()
            .then((permStatus) => {
                console.log('firebase permissions',permStatus);
                if(permStatus.isEnabled) {
                    // just request a token and see what happens for now
                    this.firebase.getBadgeNumber()
                        .then((num) => console.log('--->>firebase current badge number',num));
            
                    this.firebase.getToken()
                        .then((token) => {
                            if(!token) {
                                console.log('--->>firebase reg reports success, but no token?!');
                            }
                        })
                        .catch((err) => console.log('--->>firebase reg got error',err));
            
                    this.firebase.onTokenRefresh()
                        .subscribe(
                            (token) => {
                                if(this.firebaseToken != token) {
                                    this.traipseData.registerPushToken(token)
                                        .then((result) => console.log('-->>push token send to API:',result))
                                        .catch((err) => console.log('-->>err sending push token:',err));
                                }
                            },
                            (error) => console.log('--->>firebase got a token error',error)
                        );
            
                    this.firebase.onNotificationOpen()
                        .subscribe(
                            (data) => console.log('--->>user opened notification',data),
                            (error) => console.log('-->>notification error',error)
                        );
                } else {
                    console.log('--->>!!! firebase detects no push permissions!');
                }
            });
    }

    private runAreaInit() {
        this.traipseData.getAreas().then(data => {
            this.areaInitRun = true;
            
            if(data == 'no_areas') {
                // offline, and have never been online - just show an error message
                this.noNetworkAlert(true);
            } else {
                if(data['offline']) {
                    this.noNetworkAlert(false);
                }

                if(data['near'] && data['near'].length > 0) {
                    console.log('found NEAR area:',data['near'][0]);
                    this.traipseData.setCurrentArea(data['near'][0].id);
                } else {
                    if(this.traipseData.getSlideshowSeen()) {
                        this.chooseArea(true);
                        this.traipseData.setCurrentArea(-1); //magic value that tells the loader to go away
                    }
                }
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
                this.areaData = area;
            }
        });

        this.homeTabs.ionChange.subscribe((ev) => {
            console.log('homeTabs ionChange',ev);
            this.ga.trackView(ev.root.pageName || ev.root.name);
        });
    }

    ionViewDidEnter() {
        if(this.areaInitRun && !this.currentArea && this.traipseData.getSlideshowSeen()) {
            this.chooseArea(true);
            this.traipseData.setCurrentArea(-1); //magic value that tells the loader to go away
        }

        this.traipseUser.isLoggedIn()
            .then((status) => {
                this.loggedIn = status;
                if(status) {
                    this.pushRegistration();
                }
            });
    }

    chooseArea(hideBack: boolean = false) {
        this.navCtrl.push(this.chooseAreaPage, {
            hideBack: hideBack,
            currentArea: this.currentArea
        });
    }

    public setArea(areaId: number, areaName: string): void {
        this.currentAreaId = areaId;
        this.currentArea = areaName;
    }

	viewTermsOfUse() {
        this.navCtrl.push(this.termsPage, {
            whichInfo: 'terms'
        });
	}

	viewPrivacyPolicy() {
        this.navCtrl.push(this.termsPage, {
            whichInfo: 'privacy'
        });
	}

	viewFAQ() {
        this.navCtrl.push(this.termsPage, {
            whichInfo: 'faq'
        });
	}

    // force reload area data from the API, and update currently-loaded blob if 
    // it's out of date
    refreshData() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Reloading'
        });
        loading.present();

        this.traipseData.getAreas(true).then(data => {
            let areaId = this.traipseData.getCurrentAreaId();
            if(areaId || areaId === 0) {
                this.traipseData.setCurrentArea(areaId); // this should make a reload happen if timestamps have changed
            } 
            loading.dismiss();
        });
    }

    noLocationSvcAlert() {
        let buttons = [
            {
                text: 'Ok, got it',
                cssClass: 'grey',
                role: 'cancel',
                handler: () => {
                    // don't do anything
                }
            }
        ];

        var alertOptions = {
            title: 'Location disabled',
            subTitle: 'Your device\'s location services are disabled, which prevents Traipse from working. Please turn on location services and then restart the app.',
            enableBackdropDismiss: false, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

    noNetworkAlert(firstLoad: boolean = false) {
        let buttons = [
            {
                text: 'Ok, got it',
                cssClass: 'grey',
                role: 'cancel',
                handler: () => {
                    // don't do anything
                }
            }
        ];

        let msg;
        if(firstLoad) {
            msg = 'It looks like this is the first time you\'ve opened the app, and there is no network connection to load data. Please check your network connection and try again.';
        } else {
            msg = 'It looks like you\'re offline. We\'ll attempt to continue with offline data, but your work won\'t be saved until you get back online.';
        }

        var alertOptions = {
            title: 'Network unavailable',
            subTitle: msg,
            enableBackdropDismiss: false, 
            cssClass: 'primary',
            buttons: buttons
        };

        this.alertCtrl.create(alertOptions).present();
    }

}
