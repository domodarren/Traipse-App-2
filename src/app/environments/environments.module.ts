import { NgModule } from '@angular/core';
import { EnvVariables } from './environments.token';
import { commonVariables } from './common';
import { devVariables } from './development';
import { prodVariables } from './production';
// import { qaVariables } from './qa';

declare const process: any; // Typescript compiler will complain without this

export function environmentFactory() {
    let env = process.env.IONIC_ENV === 'prod' ? prodVariables : devVariables;
    let merged = {...commonVariables, ...env};

    console.log(merged);
    
    return merged;
}

@NgModule({
    providers: [
        {
        provide: EnvVariables,
        // useFactory instead of useValue so we can easily add more logic as needed.
        useFactory: environmentFactory
        }
    ]
})
export class EnvironmentsModule {}
