import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

@Component({
	selector: 'page-terms',
	templateUrl: 'terms.html'
})

export class TermsPage {
    whichInfo: string = 'terms';

    constructor(
        private navCtrl: NavController,
        private params: NavParams
    ) {
        if(this.params.get('whichInfo')) {
            this.whichInfo = this.params.get('whichInfo');
        }
	}

}
