import { Injectable, Inject } from '@angular/core';
import { Http, Response, ResponseType, URLSearchParams, Headers } from '@angular/http';
import 'rxjs/add/operator/toPromise';

import { Device } from '@ionic-native/device';

import { TraipseUtils } from './traipse-utils.service';
import { TraipseData } from './traipse-data.service';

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
        private device: Device,
        private utils: TraipseUtils
    ) {
        this.apiBase = this.envVariables.apiEndpoint + '/api/v2/users'; //methods added after this

        lf.getItem('token').then(tok => {
            this.token = tok;
            if(this.token != null) this.loggedIn = true;
            console.log('got token',tok);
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

    // returns a URLSearchParams object with standard params needed by authenticated functions
    getAuthParams(): URLSearchParams {
        let params = new URLSearchParams();
        params.set('user_token', this.token);
        params.set('email', this.email);
        return params;
    }

    login(email: string, password: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let loginUrl = this.apiBase + '/log_in';

            let params = new URLSearchParams();
            params.set('email', email);
            params.set('password', password);

            this.http
                .post(loginUrl, params.toString(), { headers: this.utils.postHeaders() })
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

    facebookLogin(userData: any): Promise<any> {
        return new Promise((resolve,reject) => {
            let fbUrl = this.apiBase + '/facebook_access_token';
            let platform = (this.device && this.device.platform) ? this.device.platform : 'web'

            let params = new URLSearchParams();
            params.set('access_token', userData.authResponse.accessToken);
            params.set('email', userData.email);
            params.set('platform', platform);

            this.http
                .post(fbUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        this.token = resp['user_token'];
                        this.email = userData.email;
                        this.loggedIn = true;
                        lf.setItem('token',this.token);
                        lf.setItem('email',this.email);
                        console.log('FB login successful');
                        resolve(this.email);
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

    googleLogin(userData: any): Promise<any> {
        return new Promise((resolve,reject) => {
            let googleUrl = this.apiBase + '/google_id_token';
            let platform = (this.device && this.device.platform) ? this.device.platform : 'web'

            let params = new URLSearchParams();
            params.set('access_token', userData.idToken);
            params.set('email', userData.email);
            params.set('platform', platform);

            this.http
                .post(googleUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        this.token = resp['user_token'];
                        this.email = userData.email;
                        this.loggedIn = true;
                        lf.setItem('token',this.token);
                        lf.setItem('email',this.email);
                        console.log('G+ login successful');
                        resolve(this.email);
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

    register(name: string, email: string, password: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let regUrl = this.apiBase + '/register';

            let params = new URLSearchParams();
            params.set('name', name);
            params.set('email', email);
            params.set('password', password);

            this.http
                .post(regUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        if(resp.success == false) {
                            // some higher-level error (e.g. email already in use)
                            let msg = resp.errors.join(', ');
                            console.log('user registration error',data);
                            reject(msg);
                        } else {
                            this.token = resp['user_token'];
                            this.email = email;
                            this.name = name;
                            this.loggedIn = true;
                            lf.setItem('token',this.token);
                            lf.setItem('email',email);
                            lf.setItem('name',name);
                            console.log('user registration successful');
                            resolve(this.email);
                        }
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

            let params = new URLSearchParams();
            params.set('email', this.email);
            params.set('user_token', this.token);

            logoutUrl = logoutUrl + '?' + params.toString();

            this.http
                .delete(logoutUrl)
                .subscribe(
                    resp => {
                        this.localLogout();
                        resolve();
                    },
                    err => {
                        // still consider ourselves logged out, but note the error
                        console.log('user logout error!',err);
                        this.localLogout();
                        resolve();
                    }
                );
        });
    }

    resetPassword(email: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let resetUrl = this.apiBase + '/reset_password';

            let params = new URLSearchParams();
            params.set('email', this.email);

            let headers = new Headers();
            headers.append('Content-Type', 'application/x-www-form-urlencoded');

            this.http
                .post(resetUrl, params.toString(), { headers: headers })
                .subscribe(
                    resp => {
                        resolve();
                    },
                    err => {
                        console.log('password reset request failed??',err);
                        reject();
                    }
                );
        })
    }

    private localLogout() {
        this.token = null;
        this.email = null;
        this.loggedIn = false;
        lf.setItem('token',this.token);
        lf.setItem('email',this.email);
    }

}

