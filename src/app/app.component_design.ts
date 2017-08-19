import { Component } from '@angular/core';
import { Platform } from 'ionic-angular';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';

//add new pages to this list. HomePage name comes from the .ts files in the page folder
import { HomePage } from '../pages/home/home_design';
import { IntroPage } from '../pages/intro/intro_design';

import { ChooseAreaPage } from '../pages/choose_area/choose_area_design';

import { ToursPage } from '../pages/tours/tours_design';
import { TourList } from '../pages/tour_list/tour_list_design';
import { TourMap } from '../pages/tour_map/tour_map_design';

@Component({
	templateUrl: 'app.html'
})

//********************************************
export class MyApp {
	rootPage:any = ChooseAreaPage;

	constructor(platform: Platform, statusBar: StatusBar, splashScreen: SplashScreen) {
		platform.ready().then(() => {
			// Okay, so the platform is ready and our plugins are available.
			// Here you can do any higher level native things you might need.
			statusBar.styleDefault();
			splashScreen.hide();
		});
	}
}
