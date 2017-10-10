#!/bin/bash

start=1
end=99
#x_single=9
#x_double=5
x_single=15
x_double=10
#y=16
y=26
#fontsize=12
fontsize=18
color="#313131"
img="blank.png"

for n in `seq $start $end`; do
    if [ $n -lt 10 ]; then
        x=$x_single
    else
        x=$x_double
    fi

    convert blank.png -stroke $color -strokewidth 0.2 -pointsize $fontsize -annotate +$x+$y $n $n.png
    /Applications/ImageOptim.app/Contents/MacOS/ImageOptim $n.png
done
