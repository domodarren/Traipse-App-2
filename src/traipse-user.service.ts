import { Injectable, Inject } from '@angular/core';
import { Http } from '@angular/http';
import 'rxjs/add/operator/toPromise';

import { Observable } from 'rxjs/Observable';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

import { TraipseGeo } from './traipse-geo.service';

declare var require: Function;
const lf: any = require('localforage');

import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseUser {

    constructor(
        @Inject(EnvVariables) public envVariables, 
        private http: Http,
        private traipseGeo: TraipseGeo
    ) {
        lf.config({
            name: 'traipse-user'
        });
    }



}

