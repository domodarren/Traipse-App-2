There are two hacks at work here that allow cordova-plugin-firebase to work.
They may not be required in the future.

## Google Services version

**THIS MUST BE RE-DONE IF YOU REBUILD THE ANDROID PROJECT**

Edit `platforms/android/build.gradle` to use this line:

```
classpath 'com.google.gms:google-services:4.2.0' // google-services dependency from cordova-plugin-firebase
```

A stock install of `cordova-plugin-firebase` will have this dependency at 4.1.0,
which will cause a build error:

```
ERROR - Crashlytics Developer Tools error.
java.lang.IllegalArgumentException: Crashlytics found an invalid API key: REAL_APIKEY_VALUE. 
Check the Crashlytics plugin to make sure that the application has been added successfully! 
Contact support@fabric.io for assistance.
```

This fix came from https://github.com/arnesson/cordova-plugin-firebase/issues/1006#issuecomment-465227893.

## build-extras.gradle

This file at the root level of the project is merged into the Android process
automatically with the hook defined at hooks/android-tweaks.js. This hook is
added to the build process by a line in config.xml.

If this isn't working, a long string of errors occurs, all saying that aapt2
could not be run. See
https://github.com/arnesson/cordova-plugin-firebase/issues/1083#issuecomment-503224816
for more info.

## Problematic Cordova plugins

`cordova-plugin-googleplus` seems to conflict with firebase. No matter what
version I select, the Android build process fails.