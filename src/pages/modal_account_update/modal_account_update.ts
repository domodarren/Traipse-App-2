import { Component } from '@angular/core';
import { App, NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
	selector: 'modal-account_update',
	templateUrl: 'modal_account_update.html'
})

//********************************************
export class ModalAccountUpdate {
    pageName: string = "ModalAccountUpdate";

    parameters: any;

    constructor(
        public navCtrl: NavController,
        public navParams: NavParams,
        public appCtrl: App,
        private utils: TraipseUtils,
    ) {
        this.parameters = navParams.data;
    }

    //*****************
    dismiss() {
        this.navCtrl.pop();
    }
}
