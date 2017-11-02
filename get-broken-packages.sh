#!/bin/sh

ionic cordova plugin add $@ | grep peerinvalid | awk 'BEGIN { ORS=" " } {sub(/[0-9]+\.[0-9]+\.[0-9]+$/, "latest", $5); print $5}'
