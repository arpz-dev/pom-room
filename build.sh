#!/bin/sh
# Rebuilds index.html from the parts in src/ (order matters: later parts use what earlier ones define).
cd "$(dirname "$0")/src" && cat top.html room.js furn.js env.js pom.js main1.js lightaudio.js main2.js decor.js wardenv.js settings.js house.js end.html > ../index.html
