#!/usr/bin/env bash
# Wikimedia Commons へのアクセス可否を確認する。
#
#   bash scripts/check-commons-access.sh [ファイル名]
#
# 確認する項目:
#   1. API（siteinfo）        commons.wikimedia.org/w/api.php
#   2. API（ファイル検索）    同上
#   3. API（画像情報の取得）  同上。画像の URL とライセンスを取得する
#   4. ファイルページ         commons.wikimedia.org/wiki/File:...
#   5. 画像本体               upload.wikimedia.org
#
# 429 のときは Retry-After ヘッダーも表示する。すべて成功すれば終了コード 0、
# 一つでも失敗すれば 1。
# User-Agent は環境変数 COMMONS_UA で変更できる。

set -u

FILE="${1:-CHIKATSUYU-oji_monument.JPG}"
UA="${COMMONS_UA:-levart-image-check/1.0 (generic client)}"
API="https://commons.wikimedia.org/w/api.php"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

failed=0

urlencode() {
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$1"
}

# $1: 見出し, $2: URL, $3: 出力ファイル。HTTP ステータスを表示し、200 以外なら失敗にする。
check() {
  local label="$1" url="$2" out="$3"
  local code retry
  code=$(curl -sS -L -A "$UA" -D "$TMP/headers" -o "$out" -w '%{http_code}' "$url" 2>"$TMP/err") || code="ERR"
  retry=$(grep -i '^retry-after:' "$TMP/headers" 2>/dev/null | tail -1 | tr -d '\r' | cut -d' ' -f2)
  if [ "$code" = "200" ]; then
    printf '[OK]   %-28s %s\n' "$label" "$code"
    return 0
  fi
  printf '[NG]   %-28s %s%s\n' "$label" "$code" "${retry:+ (Retry-After: ${retry}s)}"
  [ "$code" = "ERR" ] && sed 's/^/       /' "$TMP/err"
  failed=1
  return 1
}

echo "User-Agent: $UA"
echo "対象ファイル: File:$FILE"
echo

check "API siteinfo" \
  "$API?action=query&meta=siteinfo&format=json" "$TMP/siteinfo.json"

check "API search" \
  "$API?action=query&list=search&srsearch=$(urlencode "Kumano Kodo")&srnamespace=6&srlimit=3&format=json" \
  "$TMP/search.json"

image_url=""
if check "API imageinfo" \
  "$API?action=query&titles=$(urlencode "File:$FILE")&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&format=json" \
  "$TMP/info.json"; then
  info=$(python3 - "$TMP/info.json" <<'EOF'
import json, re, sys
pages = json.load(open(sys.argv[1]))["query"]["pages"]
page = next(iter(pages.values()))
if "imageinfo" not in page:
    print("")
    sys.exit()
ii = page["imageinfo"][0]
meta = ii.get("extmetadata", {})
text = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
print(ii["url"])
print(f'{ii["width"]}x{ii["height"]} / {text("LicenseShortName")} / {text("Artist")}')
EOF
)
  image_url=$(printf '%s\n' "$info" | sed -n 1p)
  if [ -n "$image_url" ]; then
    printf '       %s\n' "$(printf '%s\n' "$info" | sed -n 2p)"
  else
    echo "       ファイルが見つからない"
    failed=1
  fi
fi

check "File page" \
  "https://commons.wikimedia.org/wiki/File:$(urlencode "${FILE// /_}")" "$TMP/page.html"

# imageinfo が取れなかった場合は、ファイル名の MD5 から URL を組み立てる。
if [ -z "$image_url" ]; then
  name="${FILE// /_}"
  hash=$(printf '%s' "$name" | md5sum | cut -c1-2)
  image_url="https://upload.wikimedia.org/wikipedia/commons/${hash:0:1}/${hash}/$(urlencode "$name")"
fi

if check "Image (upload.wikimedia.org)" "$image_url" "$TMP/image"; then
  kind=$(file -b "$TMP/image")
  case "$kind" in
    *image*) printf '       %s / %s bytes\n' "${kind%%,*}" "$(wc -c <"$TMP/image" | tr -d ' ')" ;;
    *) echo "       画像ではない応答: ${kind%%,*}"; failed=1 ;;
  esac
fi

echo
if [ "$failed" -eq 0 ]; then
  echo "結果: すべてアクセス可能"
else
  echo "結果: アクセスできない項目あり"
fi
exit "$failed"
