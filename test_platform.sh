#!/bin/bash

URL="https://x8b7jjzn8ogq.space.minimax.io"

echo "=== STOCKON Platform Test Report ==="
echo "Testing URL: $URL"
echo ""

echo "1. Basic Connectivity Test:"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" $URL)
if [ "$STATUS" = "200" ]; then
    echo "   ✓ Site is accessible (HTTP $STATUS)"
else
    echo "   ✗ Site returned HTTP $STATUS"
fi

echo ""
echo "2. HTML Structure Test:"
TITLE=$(curl -s $URL | grep -o "<title>.*</title>")
echo "   Page Title: $TITLE"

echo ""
echo "3. Asset Loading Test:"
JS_COUNT=$(curl -s $URL | grep -c "\.js")
CSS_COUNT=$(curl -s $URL | grep -c "\.css")
echo "   ✓ JavaScript files: $JS_COUNT"
echo "   ✓ CSS files: $CSS_COUNT"

echo ""
echo "4. Content Test (checking for key features):"
CONTENT=$(curl -s $URL)
if echo "$CONTENT" | grep -q "stockon-complete-platform"; then
    echo "   ✓ Platform name present"
else
    echo "   ✗ Platform name not found"
fi

echo ""
echo "5. Assets Verification:"
# Check if the main JS bundle loads
MAIN_JS=$(curl -s $URL | grep -oP 'src="/assets/[^"]+\.js"' | head -1)
if [ -n "$MAIN_JS" ]; then
    JS_FILE=$(echo $MAIN_JS | sed 's/src="//;s/"//')
    JS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$URL$JS_FILE")
    echo "   JavaScript bundle: HTTP $JS_STATUS"
fi

MAIN_CSS=$(curl -s $URL | grep -oP 'href="/assets/[^"]+\.css"' | head -1)
if [ -n "$MAIN_CSS" ]; then
    CSS_FILE=$(echo $MAIN_CSS | sed 's/href="//;s/"//')
    CSS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$URL$CSS_FILE")
    echo "   CSS bundle: HTTP $CSS_STATUS"
fi

echo ""
echo "=== Test Complete ==="
echo "Platform URL: $URL"
