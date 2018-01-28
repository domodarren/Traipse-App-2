import { Injectable, Inject } from '@angular/core';
import { Http, ResponseType, Headers } from '@angular/http';
import { Platform } from 'ionic-angular';
import 'rxjs/add/operator/toPromise';

import { Device } from '@ionic-native/device';

import { TraipseUtils } from './traipse-utils.service';
import { TraipseSearchParams } from './traipse-helpers';

declare var require: Function;
const lf: any = require('localforage');

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseUser {
    token: string = null;
    email: string = null;
    name: string = null;
    apiBase: string;
    loggedIn: boolean;
    ready: boolean = false;

    constructor(
        @Inject(EnvVariables) public env,
        private http: Http,
        private device: Device,
        private utils: TraipseUtils,
        platform: Platform
    ) {
        this.apiBase = this.env.apiEndpoint + '/api/v2/users'; //methods added after this

        platform.ready().then(() => {
            let p = [];
            p.push(lf.getItem('token').then(tok => {
                this.token = tok;
                if(this.token != null) {
                    this.loggedIn = true;
                } else {
                    this.loggedIn = false;
                }
                //console.log('got token',tok);
            }));
            p.push(lf.getItem('email').then(email => this.email = email));
            p.push(lf.getItem('name').then(name => this.name = name));

            Promise.all(p).then(() => this.ready = true);
        });
    }

    getEmail() { 
        return this.email;
    }

    getName() { 
        return this.name;
    }

    getToken() { 
        return this.token;
    }

    isLoggedIn(): Promise<boolean> { 
        let that = this;
        return new Promise((resolve,reject) => {
            function testAndReturn() {
                if(that.loggedIn !== true && that.loggedIn !== false) {
                    // not yet initialized
                    setTimeout(testAndReturn, 100);
                } else {
                    resolve(that.loggedIn);
                }
            }
            testAndReturn();
        });
    }

    // syncronous version of isLoggedIn - note, with this version you are NOT guaranteed 
    // to have the service initialization done, so it shouldn't be called anywhere near
    // app startup!
    isLoggedInSync(): boolean {
        return (this.loggedIn===true);
    }

    // returns a TraipseSearchParams object with standard params needed by authenticated functions
    getAuthParams(): Promise<TraipseSearchParams> {
        return new Promise((resolve,reject) => {
            let testAndReturn = () => {
                if(!this.ready) {
                    // not yet initialized
                    setTimeout(testAndReturn, 100);
                } else {
                    let params = new TraipseSearchParams();
                    params.set('user_token', this.token);
                    params.set('email', this.email);
                    resolve(params);
                }
            }
            testAndReturn();
        });
    }

    login(email: string, password: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let loginUrl = this.apiBase + '/log_in';

            let params = new TraipseSearchParams();
            params.set('email', email);
            params.set('password', password);

            this.http
                .post(loginUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        this.token = resp['user_token'];
                        this.name = resp['name'];
                        this.email = email;
                        this.loggedIn = true;
                        lf.setItem('token',this.token);
                        lf.setItem('email',email);
                        lf.setItem('name',name);
                        //console.log('login successful');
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

    facebookLogin(userData: any, email: string): Promise<any> {
        return new Promise((resolve,reject) => {
            let fbUrl = this.apiBase + '/facebook_access_token';
            let platform = (this.device && this.device.platform) ? this.device.platform : 'web'

            let params = new TraipseSearchParams();
            params.set('access_token', userData.authResponse.accessToken);
            params.set('email', email);
            params.set('platform', platform);

            this.http
                .post(fbUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        this.token = resp['user_token'];
                        this.name = resp['name'];
                        this.email = email;
                        this.loggedIn = true;
                        lf.setItem('token',this.token);
                        lf.setItem('email',this.email);
                        lf.setItem('name',this.name);
                        //console.log('FB login successful');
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

            let params = new TraipseSearchParams();
            params.set('id_token', userData.idToken);
            params.set('email', userData.email);
            params.set('platform', platform);

            this.http
                .post(googleUrl, params.toString(), { headers: this.utils.postHeaders() })
                .subscribe(
                    data => {
                        let resp = data.json();
                        this.token = resp['user_token'];
                        this.token = resp['name'];
                        this.email = userData.email;
                        this.loggedIn = true;
                        lf.setItem('token',this.token);
                        lf.setItem('email',this.email);
                        lf.setItem('name',this.name);
                        //console.log('G+ login successful');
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

            let params = new TraipseSearchParams();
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
                            reject({status: 'fail', msg: msg});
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
                            reject({status: 'error', msg: err});
                        } else {
                            console.log('login failure',err);
                            reject({status: 'error', msg: err});
                        }
                    }
                );
        });
    }

    logout(): Promise<any> {
        return new Promise((resolve,reject) => {
            let logoutUrl = this.apiBase + '/log_out';

            let params = new TraipseSearchParams();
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

            let params = new TraipseSearchParams();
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
                        reject(err);
                    }
                );
        });
    }

    // change user data
    changePassword(newPassword: string): Promise<any> {
        return this.changeData(newPassword, null, null);
    }
    changeEmail(newEmail: string): Promise<any> {
        return this.changeData(null, newEmail, null);
    }
    changeName(newName: string): Promise<any> {
        return this.changeData(null, null, newName);
    }

    // set data that isn't returned by the login call
    setName(name: string): void {
        this.name = name;
    }

    // since all the network stuff is repeated, this is the internal function for change
    // password/name/email address - only *one* of these should be set at a time!
    private changeData(newPassword: string, newEmail: string, newName: string): Promise<any> {
        return new Promise((resolve,reject) => {
            this.getAuthParams().then((params) => {
                let changeUrl = this.apiBase;

                if(newPassword != null) {
                    changeUrl = changeUrl + '/change_password';
                    params.set('password', newPassword);
                } else if(newEmail != null) {
                    changeUrl = changeUrl + '/change_email';
                    params.set('new_email', newEmail);
                } else if(newName != null) {
                    changeUrl = changeUrl + '/change_name';
                    params.set('name', newName);
                } else {
                    reject('incorrect_params');
                }
    
                let headers = new Headers();
                headers.append('Content-Type', 'application/x-www-form-urlencoded');
    
                this.http
                    .post(changeUrl, params.toString(), { headers: headers })
                    .subscribe(
                        resp => {
                            let data = resp.json();
                            if(newEmail != null) {
                                if(data.success) {
                                    this.updateUserEmail(newEmail).then(() => resolve());
                                } else {
                                    reject('Email not available, please try again');
                                }
                            } else if(newName != null) {
                                if(data.success) {
                                    this.updateUserName(newName).then(() => resolve());
                                } else {
                                    reject('Name change failed, please try again');
                                }
                            } else {
                                if(data.success) {
                                    resolve();
                                } else {
                                    reject('Password change failed, please try again');
                                }
                            }
                        },
                        err => {
                            console.log('password change failed',err);
                            reject(err);
                        }
                    );
            });
        });
    }

    private localLogout() {
        this.token = null;
        this.email = null;
        this.name = null;
        this.loggedIn = false;
        lf.setItem('token',this.token);
        lf.setItem('email',this.email);
        lf.setItem('name',this.name);
    }

    private updateUserEmail(newEmail: string): Promise<any> {
        return new Promise((resolve,reject) => {
            this.email = newEmail;
            lf.setItem('email', newEmail).then(() => resolve());
        });
    }

    private updateUserName(newName: string): Promise<any> {
        return new Promise((resolve,reject) => {
            this.name = newName;
            lf.setItem('name', newName).then(() => resolve());
        });
    }

}

