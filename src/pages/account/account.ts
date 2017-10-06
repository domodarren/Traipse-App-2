import { Component } from '@angular/core';
import { App, NavController, Platform } from 'ionic-angular';
import { TraipseData } from '../../traipse-data.service';

//tab content
import { Login } from '../login/login';
import { Signup } from '../signup/signup';

@Component({
    selector: 'page-account',
    templateUrl: 'account.html'
})

export class AccountPage {
    tabLogin: any;
    tabSignup: any;

    constructor(
        public navCtrl: NavController,
        public platform: Platform,
        public traipseData: TraipseData
    ) {
        this.tabLogin = Login;
        this.tabSignup = Signup;
    }
}
