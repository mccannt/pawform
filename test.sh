set -eu
node_modules/.bin/esbuild check.js --bundle --platform=node --format=esm --target=es2022 --loader:.wasm=binary --outfile=test.mjs && node test.mjs >tests 2>&1
tail -c650 tests
