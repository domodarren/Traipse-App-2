import { Component } from '@angular/core';
import { NavController, NavParams, Platform } from 'ionic-angular';

@Component({
	selector: 'page-terms',
	templateUrl: 'terms.html'
})

export class TermsPage {
    pageName: string = "TermsPage";

    whichInfo: string = 'terms';

    constructor(
        public platform: Platform,
        private navCtrl: NavController,
        private params: NavParams
    ) {
        if(this.params.get('whichInfo')) {
            this.whichInfo = this.params.get('whichInfo');
        }
	}

}
