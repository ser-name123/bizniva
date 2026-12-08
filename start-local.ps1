$env:NEXT_TEST_WASM_DIR = Join-Path $PSScriptRoot "node_modules\@next\swc-wasm-nodejs"
npx next dev --webpack -p 3005
