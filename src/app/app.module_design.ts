import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';

import { MyApp } from './app.component_design';

//add new pages to this list, the declarations list, and entryComponents below. HomePage name comes from the .ts files in the page folder
import { HomePage } from '../pages/home/home_design';
import { IntroPage } from '../pages/intro/intro_design';

import { ChooseAreaPage } from '../pages/choose_area/choose_area_design';

import { ToursPage } from '../pages/tours/tours_design';
import { TourList } from '../pages/tour_list/tour_list_design';
import { TourMap } from '../pages/tour_map/tour_map_design';

//********************************************
@NgModule({
	declarations: [
		MyApp,

		HomePage,
		IntroPage,

		ChooseAreaPage,

		ToursPage,
		TourList,
		TourMap,
	],
	imports: [
		BrowserModule,
		IonicModule.forRoot(MyApp)
	],
	bootstrap: [IonicApp],
	entryComponents: [
		MyApp,

		HomePage,
		IntroPage,

		ChooseAreaPage,

		ToursPage,
		TourList,
		TourMap,
	],
	providers: [
		StatusBar,
		SplashScreen,
		{provide: ErrorHandler, useClass: IonicErrorHandler}
	]
})

//********************************************
export class AppModule {}
