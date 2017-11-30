import { Component, ViewChild } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
    selector: 'page-profile',
    templateUrl: 'profile.html'
})

export class ProfilePage {
    pageName: string = "ProfilePage";

    constructor(
        public navCtrl: NavController,
    ) {
    }
}
