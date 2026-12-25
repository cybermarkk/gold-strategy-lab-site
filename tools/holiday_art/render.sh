# usage: render.sh "s=garland&p=xmas" id
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; rm -f "out/$2.done"
timeout 75 "$CH" --headless=new --user-data-dir="$PWD/prof-$2" --no-first-run --enable-gpu --use-angle=d3d11 --ignore-gpu-blocklist --remote-debugging-port=0 --enable-logging=stderr --v=0 "http://127.0.0.1:8791/scene.html?$1" >"out/$2.log" 2>&1 & P=$!
for i in $(seq 1 70); do [ -f "out/$2.done" ] && break; sleep 1; done; kill $P 2>/dev/null
echo "$2 after ${i}s: $(cat out/$2.done 2>/dev/null || grep -iE 'console|error' out/$2.log | grep -viE 'gcm|registration|usb|DEPRECATED' | head -5)"
