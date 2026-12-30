#!/bin/sh
# usage: sh verify.sh https://app.azurewebsites.net expected-version
for i in $(seq 1 30); do
  curl -fs "$1/health" | grep -q "\"version\":\"$2\"" && { echo "Live: $2"; exit 0; }
  sleep 10
done
echo "Version $2 did not come up"; exit 1
