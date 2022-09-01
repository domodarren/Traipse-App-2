# Android

To sign the app for release, copy the .properties files from
`android_platform_files` to `platforms/android` and update the `storeFile=`
lines in each to match the correct path to your local Traipse keystore. This
file is not in source control.

You must use `cordova build --release` to sign the APKs. Android Studio does not
appear to like the Traipse keystore file.

# iOS

You must install cocoapods to build this. Homebrew works well for this.

You may need to cd into `platforms/ios/` and run `pod install` for compiles to work.

You must open `platforms/ios/Traipse.xcworkspace` in Xcode, not the
`platforms/ios/Traipse.xcodeproj` directory. I recommend using the legacy build
system in Xcode, but it may work with the current one.