import { Injectable, Inject } from '@angular/core';
import { Http, Response, ResponseType } from '@angular/http';
import 'rxjs/add/operator/toPromise';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { Facebook, FacebookLoginResponse } from '@ionic-native/facebook';
import { GooglePlus } from '@ionic-native/google-plus';

import { TraipseGeo } from './traipse-geo.service';

declare var require: Function;
const lf: any = require('localforage');

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseUser {
    token: string;
    email: string;
    name: string;
    apiBase: string;
    loggedIn: boolean = false;

    constructor(
        @Inject(EnvVariables) public envVariables, 
        private http: Http,
        private traipseGeo: TraipseGeo,
        private gPlus: GooglePlus,
        private fb: Facebook
    ) {
        lf.config({
            name: 'traipse-user'
        });

        this.apiBase = this.envVariables.apiEndpoint + '/api/v2/users'; //methods added after this

        lf.getItem('token').then(tok => {
            this.token = tok;
            if(this.token != null) this.loggedIn = true;
        });
        lf.getItem('email').then(email => this.email = email);
        lf.getItem('name').then(name => this.name = name);
    }

    getEmail() { 
        return this.email;
    }

    getToken() { 
        return this.token;
    }

    isLoggedIn() { 
        return this.loggedIn;
    }

    login(email: string, password: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let loginUrl = this.apiBase + '/log_in';
            let params = {
                email: email,
                password: password
            };

            this.http
            .post(loginUrl, params)
            .subscribe(
                data => {
                    let resp = data.json();
                    this.token = resp['user_token'];
                    this.email = email;
                    this.loggedIn = true;
                    lf.setItem('token',this.token);
                    lf.setItem('email',email);
                    console.log('login successful');
                    resolve(email);
                },
                err => {
                    if(err.type == ResponseType.Error) {
                        console.log('network or other failure',err);
                        reject(err);
                    } else {
                        console.log('login failure',err);
                        reject(err);
                    }
                }
            );

        });
    }

    logout(): Promise<any> {
        return new Promise((resolve,reject) => {
            let logoutUrl = this.apiBase + '/log_out';
            let params = {
                email: this.email,
                user_token: this.token
            };
            this.http.delete(logoutUrl, params).subscribe(resp => {
                resolve(resp);
            });
        });
    }

}

