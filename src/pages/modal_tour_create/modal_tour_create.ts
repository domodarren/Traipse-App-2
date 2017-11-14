import { Component } from '@angular/core';
import { App, NavController, NavParams, ViewController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';

@Component({
    selector: 'modal-tour_create',
    templateUrl: 'modal_tour_create.html'
})

//********************************************
export class ModalTourCreate {
    pageName: string = "ModalTourCreate";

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
