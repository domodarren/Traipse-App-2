import { Component, Inject } from '@angular/core';
import { App, Platform, NavController } from 'ionic-angular';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { GoogleAnalytics } from '@ionic-native/google-analytics';
import { File } from '@ionic-native/file';
import { Deeplinks } from '@ionic-native/deeplinks';
import { ImageLoaderConfig } from 'ionic-image-loader';
import { LocalNotifications } from '@ionic-native/local-notifications';

import { TraipseData } from '../traipse-data.service';

// pages
import { HomePage } from '../pages/home/home';
import { IntroPage } from '../pages/intro/intro';
import { MyJourney } from '../pages/my_journey/my_journey';
import { NearMe } from '../pages/near_me/near_me';

import { ChooseAreaPage } from '../pages/choose_area/choose_area';
import { ModalAreaMissing } from '../pages/modal_area_missing/modal_area_missing';

import { TourDetailPage } from '../pages/tour_detail/tour_detail';

import { CountdownPage } from '../pages/countdown/countdown';
import { TourPage } from '../pages/tour/tour'; //active tour page

import { StopDetailPage } from '../pages/stop_detail/stop_detail';
import { AreaDetailPage } from '../pages/area_detail/area_detail';
import { ChallengePage } from '../pages/challenge/challenge';
import { ModalAnswer } from '../pages/modal_answer/modal_answer';
import { ModalCertificate } from '../pages/modal_certificate/modal_certificate';
//partials
import { TourList } from '../pages/tour_list/tour_list';
import { TourMap } from '../pages/tour_map/tour_map'; //partial of map w/ pins. allows us to be able to place a non-interacive version on the TourDetailPage in the future
import { TermsPage } from '../pages/terms/terms';
import { LocalNotificationPage } from '../pages/local_notification/local_notification';

import { EnvVariables } from './environments/environments.token';

declare const document: any;
declare const window: any;

@Component({
  templateUrl: 'app.html'
})
export class MyApp {
    public rootPage:any = HomePage;
    private navCtrl: NavController;
    
    // this tracks notifications that have come through the system service - 
    // secondary duplicate check (main check is in the geo-notify service), but 
    // needed here too in case redundant notifications get queued
    private seenNotifications: Array<number> = [];

    constructor(
        private app: App,
        private platform: Platform, 
        private file: File, 
        private splashScreen: SplashScreen, 
        private ga: GoogleAnalytics,
        private imageLoaderConfig: ImageLoaderConfig,
        private deeplinks: Deeplinks,
        private localNotifications: LocalNotifications,
        private statusBar: StatusBar,
        @Inject(EnvVariables) public env
    ) {
        this.platform.ready().then(() => {
            this.navCtrl = this.app.getRootNav();

            // image loader setup
            this.imageLoaderConfig.enableSpinner(this.env.imgLoader.spinner);
            if(this.env.imgLoader.debug) {
                this.imageLoaderConfig.enableDebugMode();
            }
            this.imageLoaderConfig.setMaximumCacheSize(this.env.imgLoader.cacheSize);
            this.imageLoaderConfig.useImageTag(true);
            this.imageLoaderConfig.setFallbackUrl(this.file.applicationDirectory+'www/assets/images/missing/missing.png');

            this.statusBar.hide();
            this.splashScreen.hide();

            if(this.platform.is('cordova')) {
                // GA startup
                this.ga.startTrackerWithId(this.env.googleAnalyticsId)
                    .then(() => {
                        console.log('Google analytics started!');
                    })
                    .catch((err) => {
                        console.log('problem starting GA:',err);
                    });
    
                // local notifications setup
                /*this.localNotifications.on('trigger', (data) => {
                    this.processNotification(data, this.seenNotifications);
                });
                this.localNotifications.on('click', (data) => {
                    this.processNotification(data, this.seenNotifications);
                });
                */
    
                // check for launch data (for cold start)
                if(window.cordova && window.cordova.plugins.notification.local.launchDetails) {
                    this.processNotification(window.cordova.plugins.notification.local.launchDetails,this.seenNotifications);
                }
    
                // incoming deeplinks routing
                this.deeplinks
                    .route({
                        /* can't get the dumb routes to match, but who cares, we'll just do everything from the nomatch block
                        '/stop': StopDetailPage,
                        '/home': HomePage,
                        '/stop/:stopId': StopDetailPage,
                        '/tour/:tourId': TourDetailPage
                        */
                    })
                    .subscribe((match) => {
                        console.log('>>deeplink match',match);
                    }, (nomatch) => {
                        console.log('>>deeplink nomatch',nomatch.$link);
                        let data = nomatch.$link;
                        let path = data.path.match(/^\/([a-z]+)([/0-9]*)/i);
                        console.log(path);
                        if(path.length > 0 && path[1] == 'stop') {
                            let stopId = parseInt(path[2].replace('/',''));
                            console.log('stop match:',stopId);
                            this.navCtrl.push(StopDetailPage, {
                                stopId: stopId
                            });
                        }
    
                        if(path.length > 0 && path[1] == 'tour') {
                            let tourId = parseInt(path[2].replace('/',''));
                            console.log('tour match:',tourId);
                            this.navCtrl.push(TourDetailPage, {
                                tourId: tourId
                            });
                        }
                    });
            }

        });
    }

    private processNotification(nData: any, seen: Array<number>) {
        if(seen.indexOf(nData.id) == -1) {
            seen.push(nData.id);

            this.navCtrl.push(LocalNotificationPage, {
                data: JSON.parse(nData.data)
            }).then(() => this.localNotifications.clearAll()); //remove from status bar
        } else {
            //console.log('-->>local notification',nData,'was already seen, skipping');
            this.localNotifications.clearAll(); //remove from status bar
        }
    }
}

