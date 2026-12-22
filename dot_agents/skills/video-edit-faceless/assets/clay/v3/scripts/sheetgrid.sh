#!/bin/bash
# frames of a test video -> contact sheets of 9 (3 x 3). usage: sheetgrid.sh <mp4> <out prefix> [cols] [rows] [width]
c=${3:-3}; r=${4:-3}; w=${5:-420}
ffmpeg -nostdin -v error -y -i "$1" -vf "scale=$w:-1,drawtext=text='%{n}':fontsize=36:fontcolor=yellow:box=1:boxcolor=black@0.6:x=8:y=8,tile=${c}x${r}" -fps_mode passthrough "$2-%d.jpg"
