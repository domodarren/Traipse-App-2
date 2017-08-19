import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';

@Component({
	selector: 'tour_list',
	templateUrl: 'tour_list.html'
})

//********************************************
export class TourList {
	link_text: any;
	tour_class: any;

	tour_data = [];

	constructor(
		public navCtrl: NavController,
	) {
		this.link_text = "DOCS";
		this.tour_class = 'secondary';

		this.tour_data = [
			{
				'title': 'Angular',
				'icon': 'angular',
				'description': 'A powerful Javascript framework for building single page apps. Angular is open source, and maintained by Google.',
				'color': '#E63135'
			},
			{
				'title': 'CSS3',
				'icon': 'css3',
				'description': 'The latest version of cascading stylesheets - the styling language of the web!',
				'color': '#0CA9EA'
			},
			{
				'title': 'HTML5',
				'icon': 'html5',
				'description': 'The latest version of the web\'s markup language.',
				'color': '#F46529'
			},
		];
	}

	//*****************
	view_tour_details(item) {
		console.log(item);
//		this.navCtrl.push(NavigationDetailsPage, { item: item });
	}
}
