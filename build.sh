#!/bin/sh
# Bundle: vendored WICG spatial-nav polyfill + OpenTubeX TV glue -> otx-mod.js
cat vendor/spatial-navigation-polyfill.js > otx-mod.js
printf '\n/* === OpenTubeX TV glue (see src/glue.js) === */\n' >> otx-mod.js
cat src/glue.js >> otx-mod.js
echo "built otx-mod.js ($(wc -c < otx-mod.js) bytes)"
