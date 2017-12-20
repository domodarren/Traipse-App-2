import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';

import { AgmCoreModule } from '@agm/core';
import { AgmJsMarkerClustererModule } from '@agm/js-marker-clusterer';
import { IonicImageLoader, ImageLoader } from 'ionic-image-loader';
import { EnvironmentsModule } from './environments/environments.module';
import { IonicAudioModule, AudioProvider } from 'ionic-audio';

import { MyApp } from './app.component_design';
import { TraipseUtils } from '../traipse-utils.service';

//add new pages to this list, the declarations list, and entryComponents below. HomePage name comes from the .ts files in the page folder
import { IntroPage } from '../pages/intro/intro_design';

import { HomePage } from '../pages/home/home_design';
import { MyJourney } from '../pages/my_journey/my_journey_design';
import { NearMe } from '../pages/near_me/near_me_design';

import { TourCreate } from '../pages/tour_create/tour_create_design';
import { ModalTourCreate } from '../pages/modal_tour_create/modal_tour_create_design';

import { ChooseAreaPage } from '../pages/choose_area/choose_area_design';
import { ModalAreaMissing } from '../pages/modal_area_missing/modal_area_missing_design';

import { TourDetailPage } from '../pages/tour_detail/tour_detail_design';

import { CountdownPage } from '../pages/countdown/countdown_design';
import { TourPage } from '../pages/tour/tour_design'; //active tour page

import { StopDetailPage } from '../pages/stop_detail/stop_detail_design'; //stop detail page (can't call this location details like i want to)
import { ChallengePage } from '../pages/challenge/challenge_design';
import { ModalAnswer } from '../pages/modal_answer/modal_answer_design';
import { ModalCertificate } from '../pages/modal_certificate/modal_certificate_design';

import { AccountPage } from '../pages/account/account_design';
import { Login } from '../pages/login/login_design';
import { Signup } from '../pages/signup/signup_design';
import { ProfilePage } from '../pages/profile/profile_design';
import { ModalAccountUpdate } from '../pages/modal_account_update/modal_account_update_design';

//partials
import { TourList } from '../pages/tour_list/tour_list_design';
import { TourMap } from '../pages/tour_map/tour_map_design'; //partial of map w/ pins. allows us to be able to place a non-interacive version on the TourDetailPage in the future

//********************************************
@NgModule({
	declarations: [
		MyApp,

		IntroPage,

		HomePage,
		MyJourney,
		NearMe,

		TourCreate,
		ModalTourCreate,

		ChooseAreaPage,
		ModalAreaMissing,

		TourDetailPage,

		TourList,
		TourMap,

		CountdownPage,

		TourPage,

		StopDetailPage,
		ChallengePage,
		ModalAnswer,
		ModalCertificate,

		AccountPage,
		Login,
		Signup,
		ProfilePage,
		ModalAccountUpdate
	],
	imports: [
		BrowserModule,
        EnvironmentsModule,
		AgmCoreModule.forRoot({
            apiKey: 'AIzaSyD2RXPsOgjrrk4eUCoh00fJKeQ2d7oz-8s'
        }),
        AgmJsMarkerClustererModule,
        IonicImageLoader.forRoot(),
		IonicModule.forRoot(MyApp),
		IonicAudioModule.forRoot()
	],
	bootstrap: [IonicApp],
	entryComponents: [
		MyApp,
		IntroPage,

		HomePage,
		MyJourney,
		NearMe,

		TourCreate,
		ModalTourCreate,

		ChooseAreaPage,
		ModalAreaMissing,

		TourDetailPage,

		TourList,
		TourMap,

		CountdownPage,

		TourPage,

		StopDetailPage,
		ChallengePage,
		ModalAnswer,
		ModalCertificate,

		AccountPage,
		Login,
		Signup,
		ProfilePage,
		ModalAccountUpdate
	],
	providers: [
		StatusBar,
		SplashScreen,
		TraipseUtils,
        ImageLoader,
		{provide: ErrorHandler, useClass: IonicErrorHandler}
	]
})

//********************************************
export class AppModule {}
