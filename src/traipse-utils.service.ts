import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';

@Injectable()
export class TraipseUtils {
    constructor(
        @Inject(EnvVariables) public envVariables
    ) {}

    // time is in decimal hours (i.e., 0.75, 1.5, etc)
	formatTime(time) {
        // convert to minutes
        time = Math.ceil(time*60);

		//round to nearest 15 minute mark
		time = Math.round(time / 15) * 15;

		var label = '';

		var hours = time / 60; //Math.floor(time / 60);
		var minutes = (time % 60); //ignore any hours

		if (hours >= 1) {
			//hours
			label = "" + hours + ' hour';
			label += (hours == 1) ? '' : 's';
		} else {
			//minutes
			label = "" + minutes + ' minute';
			label += (minutes == 1) ? '' : 's';
		}

		return label;
	}

	formatCssBackgroundUrl(url) {
		return "url('" + url + "')";
	}
}
