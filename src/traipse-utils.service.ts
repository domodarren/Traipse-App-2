import { Injectable, Inject } from '@angular/core';
import { EnvVariables } from './app/environments/environments.token';
import { Headers } from '@angular/http';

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

	formatOrdinal(number) {
		//https://stackoverflow.com/questions/13627308/add-st-nd-rd-and-th-ordinal-suffix-to-a-number
		var suffix = ['th', 'st', 'nd', 'rd'];
		var v = number % 100;

		return this.humanizeNumber(number) + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
	}

	humanizeNumber(number) {
		//https://stackoverflow.com/questions/40661634/formatting-a-number-to-have-commas-at-every-1000-factor
		return (number).toLocaleString('en');
	}

    postHeaders() {
        let headers = new Headers();
        headers.append('Content-Type', 'application/x-www-form-urlencoded');
        return headers;
    }

    // custom conversion of an array to POST array parameters 
    postArrayString(fieldName: string, input: Array<any>): string {
        let output = '';
        for(let item of input) {
            output += fieldName + '[]=' + item.toString() + '&';
        }

        // omit final trailing '&' in return
        return output.substr(0,output.length-1);
    }
    
}
