import { Component, Inject } from '@angular/core';
import { App, Platform, NavController } from 'ionic-angular';
//import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { GoogleAnalytics } from '@ionic-native/google-analytics';
import { File } from '@ionic-native/file';
import { ImageLoaderConfig } from 'ionic-image-loader';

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

import { EnvVariables } from './environments/environments.token';

declare const document: any;

@Component({
  templateUrl: 'app.html'
})
export class MyApp {
    public rootPage:any = HomePage;

    constructor(
        app: App,
        platform: Platform, 
        file: File, 
        splashScreen: SplashScreen, 
        ga: GoogleAnalytics,
        imageLoaderConfig: ImageLoaderConfig,
        @Inject(EnvVariables) public env
    ) {
        platform.ready().then(() => {
            imageLoaderConfig.enableSpinner(this.env.imgLoader.spinner);
            if(this.env.imgLoader.debug) {
                imageLoaderConfig.enableDebugMode();
            }
            imageLoaderConfig.setMaximumCacheSize(this.env.imgLoader.cacheSize);
            imageLoaderConfig.useImageTag(true);
            imageLoaderConfig.setFallbackUrl(file.applicationDirectory+'www/assets/images/missing/missing.png');

            ga.startTrackerWithId(this.env.googleAnalyticsId)
                .then(() => {
                    console.log('Google analytics started!');
                })
                .catch((err) => {
                    console.log('problem starting GA:',err);
                });
            // Okay, so the platform is ready and our plugins are available.
            // Here you can do any higher level native things you might need.
            //statusBar.styleDefault();
            if(platform.is('ios')) {
                console.log('...detected iOS');
                //statusBar.styleDefault();
                //statusBar.hide();
                //statusBar.overlaysWebView(false);
            } else {
                console.log('...detected non-iOS');
                //statusBar.backgroundColorByHexString('#4cb48a');
                //statusBar.overlaysWebView(true);
            }
            splashScreen.hide();
        });
    }
}

