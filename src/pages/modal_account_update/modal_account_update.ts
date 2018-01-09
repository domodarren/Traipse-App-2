import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, LoadingController } from 'ionic-angular';
import { TraipseUtils } from '../../traipse-utils.service';
import { TraipseUser } from '../../traipse-user.service';

@Component({
	selector: 'modal-account_update',
	templateUrl: 'modal_account_update.html'
})

//********************************************
export class ModalAccountUpdate {
    pageName: string = "ModalAccountUpdate";

    email: string = null;
    initialEmail: string = null;
    name: string = null;
    initialName: string = null;
    password: string = null;
    passwordConfirm: string = null;
    errorState: string = null;

    formType: string = null;

	constructor(
		public navCtrl: NavController,
		public params: NavParams,
		public viewCtrl: ViewController,
		public loadingCtrl: LoadingController,
        private utils: TraipseUtils,
        private traipseUser: TraipseUser
	) {
		this.initialEmail = this.email = this.params.get('email');
		this.initialName = this.name = this.params.get('name');
        this.formType = this.params.get('formType');

        //console.log(this.email,this.name,this.formType);
	}

	//*****************
	cancel() {
		this.viewCtrl.dismiss();
	}

	//*****************
	save() {
        let loading = this.loadingCtrl.create({
            spinner: 'dots',
            content: 'Saving'
        });

        if(this.formType == 'password') {
            // make sure password meets requirements
            if(this.password.length < 6) {
                this.errorState = 'Password must be at least six characters';
                return;
            }

            if(this.password != this.passwordConfirm) {
                this.errorState = 'Passwords must match';
                return;
            }

            this.errorState = null;

            loading.present();
            this.traipseUser.changePassword(this.password)
                .then(() => {
                    loading.dismiss();
                    this.viewCtrl.dismiss();
                })
                .catch((err) => {
                    loading.dismiss();
                    this.errorState = 'Problem saving password: '+err;
                });
        } else {
            this.errorState = null;
            loading.present();

            let doEmail = false;
            let doName = false;

            if(this.email != this.initialEmail) {
                // make sure this looks like an email address - really rough check...
                if(this.email.indexOf('@') <= 0) {
                    this.errorState = 'Invalid email address';
                    loading.dismiss();
                    return;
                }

                doEmail = true;
            }

            if(this.name != this.initialName) {
                doName = true;
            }

            if(doEmail) {
                this.traipseUser.changeEmail(this.email)
                    .then(() => {
                        if(doName) {
                            return this.traipseUser.changeName(this.name);
                        }
                    })
                    .then(() => {
                        loading.dismiss();
                        this.viewCtrl.dismiss();
                    })
                    .catch((err) => {
                        this.errorState = 'Problem saving: '+err;
                        loading.dismiss();
                    });
            } else if(doName) {
                this.traipseUser.changeName(this.name)
                    .then(() => {
                        loading.dismiss();
                        this.viewCtrl.dismiss();
                    })
                    .catch((err) => {
                        this.errorState = 'Problem saving: '+err;
                        loading.dismiss();
                    });
            }
        }
	}
}
