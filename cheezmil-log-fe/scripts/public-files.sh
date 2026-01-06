#!/bin/bash

root=$(pwd)

# SDK
target_sdk="${root}/public/cheezmil-log"
mkdir -p "$target_sdk"
cp "${root}/node_modules/@huolala-tech/cheezmil-log-browser/dist/iife/index.min.js" "${root}/public/cheezmil-log/index.min.js"

# Official plugins
target_plugin="${root}/public/plugin"
# @huolala-tech/cheezmil-log-plugin-rrweb
mkdir -p "${target_plugin}/rrweb"
cp "${root}/node_modules/@huolala-tech/cheezmil-log-plugin-rrweb/dist/iife/index.min.js" "${root}/public/plugin/rrweb/index.min.js"
# @huolala-tech/cheezmil-log-plugin-data-harbor
mkdir -p "${target_plugin}/data-harbor"
cp "${root}/node_modules/@huolala-tech/cheezmil-log-plugin-data-harbor/dist/iife/index.min.js" "${root}/public/plugin/data-harbor/index.min.js"
# @huolala-tech/cheezmil-log-plugin-ospy
mkdir -p "${target_plugin}/ospy"
cp "${root}/node_modules/@huolala-tech/cheezmil-log-plugin-ospy/dist/iife/index.min.js" "${root}/public/plugin/ospy/index.min.js"

# source-map
target_sourcemap="${root}/public/source-map"
mkdir -p "$target_sourcemap"
cp "${root}/node_modules/source-map/dist/source-map.js" "${root}/public/source-map/source-map.min.js"
cp "${root}/node_modules/source-map/lib/mappings.wasm" "${root}/public/source-map/mappings.wasm"

# shiki
cp -R "${root}/node_modules/shiki" "${root}/public/shiki"
