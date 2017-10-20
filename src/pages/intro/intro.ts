import { Component, ViewChild } from '@angular/core';
import { NavController, Slides } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

@Component({
	selector: 'page-intro',
	templateUrl: 'intro.html'
})

export class IntroPage {
    pageName: string = "IntroPage";

    @ViewChild(Slides) slides: Slides;

    constructor(
        private navCtrl: NavController,
        private traipseData: TraipseData
    ) {
	}

    finished() {
        this.traipseData.setSlideshowSeen(true);
        this.navCtrl.pop();
    }

}
