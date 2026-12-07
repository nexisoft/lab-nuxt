#!/bin/sh
# deploy/site/make-secrets.sh: fills the empty secrets in cms.env, copies the shared ones into
# web.env, and makes both files readable by their owner only. Safe to run again: it never changes a
# secret that is already set in cms.env.
set -eu
cd "$(dirname "$0")"

if [ ! -f cms.env ] || [ ! -f web.env ]; then
  echo "First: cp cms.env.example cms.env && cp web.env.example web.env" >&2
  exit 1
fi

fill() { # fill <key>: gives an empty key in cms.env a new random value
  if grep -q "^$1=$" cms.env; then
    sed -i "s|^$1=$|$1=$(openssl rand -hex 32)|" cms.env
  fi
}
copy() { # copy <cms key> <web key>: web.env gets the value from cms.env
  value=$(grep "^$1=" cms.env | cut -d= -f2-)
  sed -i "s|^$2=.*|$2=$value|" web.env
}

fill PAYLOAD_SECRET
fill REVALIDATE_SECRET
fill PREVIEW_SECRET
fill SITE_API_SECRET
copy REVALIDATE_SECRET NUXT_REVALIDATE_SECRET
copy PREVIEW_SECRET NUXT_PREVIEW_SECRET
copy SITE_API_SECRET NUXT_CMS_API_SECRET

chmod 600 cms.env web.env
echo "Secrets set in cms.env and web.env (mode 600)."
