import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { HttpModule } from '@angular/http';

import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';
import { File } from '@ionic-native/file';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { AndroidPermissions } from '@ionic-native/android-permissions';
import { Deeplinks } from '@ionic-native/deeplinks';
import { Geolocation } from '@ionic-native/geolocation';
import { AgmCoreModule } from '@agm/core';
import { AgmJsMarkerClustererModule } from '@agm/js-marker-clusterer';
import { HaversineService } from 'ng2-haversine';
import { GooglePlus } from '@ionic-native/google-plus';
import { Facebook } from '@ionic-native/facebook';
import { Device } from '@ionic-native/device';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { Diagnostic } from '@ionic-native/diagnostic';
import { SocialSharing } from '@ionic-native/social-sharing';
import { Network } from '@ionic-native/network';
import { GoogleAnalytics } from '@ionic-native/google-analytics';
import { Firebase } from '@ionic-native/firebase';
import { IonicImageLoader, ImageLoader } from 'ionic-image-loader';
import { LocalNotifications } from '@ionic-native/local-notifications';
import { IonicAudioModule, defaultAudioProviderFactory } from 'ionic-audio';
import { YoutubePlayerMiniModule }  from 'ng2-youtube-player-mini';
import { AppAvailability } from '@ionic-native/app-availability';

import { EnvironmentsModule } from './environments/environments.module';

import { MyApp } from './app.component';

import { TraipseData } from '../traipse-data.service';
import { TraipseUtils } from '../traipse-utils.service';
import { TraipseGeo } from '../traipse-geo.service';
import { TraipseGeoNotify } from '../traipse-geo-notify.service';
import { TraipseUser } from '../traipse-user.service';

// pages
import { IntroPage } from '../pages/intro/intro';
import { HomePage } from '../pages/home/home';
import { MyJourney } from '../pages/my_journey/my_journey';
import { NearMe } from '../pages/near_me/near_me';
import { ChooseAreaPage } from '../pages/choose_area/choose_area';
import { AreaDetailPage } from '../pages/area_detail/area_detail';
import { ModalAreaMissing } from '../pages/modal_area_missing/modal_area_missing';
import { TourDetailPage } from '../pages/tour_detail/tour_detail';
import { CountdownPage } from '../pages/countdown/countdown';
import { TourPage } from '../pages/tour/tour'; //active tour page
import { StopDetailPage } from '../pages/stop_detail/stop_detail';
import { ChallengePage } from '../pages/challenge/challenge';
import { LocalNotificationPage } from '../pages/local_notification/local_notification';
import { ModalAnswer } from '../pages/modal_answer/modal_answer';
import { ModalCertificate } from '../pages/modal_certificate/modal_certificate';
//partials
import { TourList } from '../pages/tour_list/tour_list';
import { TourMap } from '../pages/tour_map/tour_map'; //partial of map w/ pins. allows us to be able to place a non-interacive version on the TourDetailPage in the future
import { AccountPage } from '../pages/account/account';
import { Login } from '../pages/login/login';
import { Signup } from '../pages/signup/signup';
import { TermsPage } from '../pages/terms/terms';
import { TourCreate } from '../pages/tour_create/tour_create';
import { ModalTourCreate } from '../pages/modal_tour_create/modal_tour_create';
import { ProfilePage } from '../pages/profile/profile';
import { ModalAccountUpdate } from '../pages/modal_account_update/modal_account_update';

declare var require: Function;
const lf: any = require('localforage');

@NgModule({
    declarations: [
        MyApp,
        HomePage,
        IntroPage,
        MyJourney,
        NearMe,
        ChooseAreaPage,
        ModalAreaMissing,
        TourDetailPage,
        TourList,
        TourMap,
        CountdownPage,
        TourPage,
        StopDetailPage,
        AreaDetailPage,
        ChallengePage,
        ModalAnswer,
        ModalCertificate,
        AccountPage,
        Login,
        Signup,
        TermsPage,
        LocalNotificationPage,
        TourCreate,
        ModalTourCreate,
        ModalAccountUpdate,
        ProfilePage
    ],
    imports: [
        BrowserModule,
        EnvironmentsModule,
        HttpModule,
        IonicAudioModule.forRoot(defaultAudioProviderFactory),
        AgmCoreModule.forRoot({
            apiKey: 'AIzaSyD2RXPsOgjrrk4eUCoh00fJKeQ2d7oz-8s'
        }),
        AgmJsMarkerClustererModule,
        IonicImageLoader.forRoot(),
        IonicModule.forRoot(MyApp),
        YoutubePlayerMiniModule
    ],
    bootstrap: [IonicApp],
    entryComponents: [
        MyApp,
        IntroPage,

        MyJourney,
        NearMe,

        HomePage,

        ChooseAreaPage,
        ModalAreaMissing,

        TourDetailPage,

        TourList,
        TourMap,

        CountdownPage,

        TourPage,

        StopDetailPage,
        AreaDetailPage,
        ChallengePage,
        ModalAnswer,
        ModalCertificate,
        AccountPage,
        Login,
        Signup,
        TermsPage,
        LocalNotificationPage,
        TourCreate,
        ModalTourCreate,
        ModalAccountUpdate,
        ProfilePage
    ],
    providers: [
        StatusBar,
        SplashScreen,
        AndroidPermissions,
        Deeplinks,
        Geolocation,
        TraipseData,
        TraipseUtils,
        TraipseGeo,
        TraipseGeoNotify,
        TraipseUser,
        HaversineService,
        Facebook,
        GooglePlus,
        Device,
        InAppBrowser,
        Diagnostic,
        SocialSharing,
        Network,
        GoogleAnalytics,
        Firebase,
        ImageLoader,
        File,
        LocalNotifications,
        AppAvailability,
        //AudioProvider,
        {provide: ErrorHandler, useClass: IonicErrorHandler}
    ]
})
export class AppModule {
    constructor() {
        lf.config({
            name: 'traipse-data'
        });
    }
}
