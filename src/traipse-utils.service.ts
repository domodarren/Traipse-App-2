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

		let label = '';

		let hours = time / 60; //Math.floor(time / 60);
		let minutes = (time % 60); //ignore any hours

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
		let suffix = ['th', 'st', 'nd', 'rd'];
		let v = number % 100;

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

    // parses stop availability array into human-readable hours
    formatAvailability(avail: any) {
        let day_names = ['Sun','Mon','Tues','Wed','Thurs','Fri','Sat'];

        // produce availability text block from array data
        function parseTime(t) {
            let suffix;
            let parts = t.split(':');
            parts[0] = parseInt(parts[0]);
            if(parts[0] >= 12) {
                suffix = "PM";
            } else {
                suffix = "AM";
            }
            if(parts[0] > 12) {
                parts[0] = parts[0]-12;
            }
            if(parts[0] == 0) {
                parts[0] = 12;
            }
            return parts[0].toString()+":"+parts[1]+suffix;
        }

        // turns the availability data arrays into human-friendly text!
        function generateAvailability(avail) {
            let consolidated = [];//for collapsing days/hours into something good for presentation
    
            //subroutine for updating the consolidated array...
            function updateConsolidated(day,times) {
                //add this day/time set to consolidated, either as new 
                //or update existing
                for(let i=0;i<consolidated.length;i++) {
                    //JSON.stringify hack to check array equality will work in this case,
                    //but isn't a good general practice!
                    if(JSON.stringify(consolidated[i].times) == JSON.stringify(times)) {
                        consolidated[i].days.push(day);
                        consolidated[i].days.sort();
                        return;//stop now
                    }
                }
                //not found, so add
                consolidated.push({times: times, days: [day]});
            }
    
            for(let i=0;i<avail.length;i++) {
                updateConsolidated(avail[i][0],avail[i].slice(1));
            }
    
            // sort into day-of-week order based on first day in each element
            consolidated.sort(function(a,b) {
                if(a.days[0] < b.days[0]) return -1;
                if(a.days[0] > b.days[0]) return 1;
                return 0;
            });
    
            // now collapse again based on *days*
            let to_remove = [];
            for(let i=consolidated.length-1; i>0; i--) {
                if(consolidated[i-1] && (JSON.stringify(consolidated[i].days) == JSON.stringify(consolidated[i-1].days))) {
                    // collapse together
                    consolidated[i-1].times = consolidated[i-1].times.concat(consolidated[i].times);
                    to_remove.push(i);
                }
            }
    
            // finally, splice out extra elements
            for(let i=0; i<to_remove.length; i++) {
                consolidated.splice(to_remove[i],1);
            }
    
            // final out text var
            let out = "";
            for(let i=0;i<consolidated.length;i++) {
                let last_day = -999;
                for(let j=0;j<consolidated[i].days.length;j++) {
                    let day = consolidated[i].days[j];
                    // make day text
                    if(j==0) { //start
                        out = out + day_names[day] + "-"; //ASSUMES next day will be sequential to start
                    } else if(day == last_day+1) {
                        //nothing
                    } else { 
                        //let out_save = out.substring(0,out.length-1);
                        out = out + day_names[consolidated[i].days[j-1]] + "," + day_names[day] + "-"; //not sequential, remove '-' and replace with ',<next_day>-'
                    }
                    last_day = day;
                }
    
                //if last day was sequential, add to out (after '-')
                if(consolidated[i].days[consolidated[i].days.length-2] == last_day-1) {
                    out = out + day_names[consolidated[i].days[consolidated[i].days.length-1]];
                } else {
                    //remove trailing '-'
                    out = out.substring(0,out.length-1);
                }

                out = out + ": ";
    
                //parse times
                for(let j=0;j<consolidated[i].times.length;j++) {
                    out = out + parseTime(consolidated[i].times[j]);
                    if(j%2 == 1) {
                        out = out + ", ";
                    } else {
                        out = out+"-";
                    }
                }
    
                //remove trailing ", "
                out = out.substring(0,out.length-2);
                //add <br /> to separate next day
                out = out + "<br />";
            }
    
            //remove trailing "<br />"
            out = out.substring(0,out.length-6);
        
            return out;
        }

        return generateAvailability(avail);
    }

    // works out completion status of tours and proper sorting
    calcAllTourStatus(tours: any, completedList: Array<number>) {
        if(!tours) return tours;

        for(let i=0; i<tours.length; i++) {
            tours[i] = this.calcSingleTourStatus(tours[i], completedList);
        }

        tours.sort(function(a,b) {
            if(a.status == 'in_progress' && b.status == 'in_progress') {
                if(a.completed == b.completed) {
                    return 0;
                } else if(a.completed < b.completed) {
                    return 1;
                } else {
                    return -1;
                }
            } else if(a.status == b.status) {
                return 0;
            } else if(a.status == 'in_progress' && b.status != 'in_progress') {
                return -1;
            } else if(b.status == 'in_progress') {
                return 1;
            } else if(a.status == 'ready' && b.status != 'ready') {
                return -1;
            } else if(b.status == 'ready') {
                return 1;
            } else {
                return 0;
            }
        });

        return tours;
    }

    calcSingleTourStatus(tour: any, completedList: Array<number>) {
        let stops = tour.locations.length;
        let visited = 0;
        for(let stop of tour.locations) {
            if(completedList.indexOf(stop) != -1) {
                visited++;
            }
        }
        if(visited == 0) {
            tour.status = 'ready';
            tour.completed = 0;
        } else if(visited > 0 && visited < stops) {
            tour.status = 'in_progress';
            tour.completed = Math.floor((visited/stops)*100);
        } else if(visited == stops) {
            tour.status = 'completed';
            tour.completed = 100;
        }

        return tour;
    }
    
}
