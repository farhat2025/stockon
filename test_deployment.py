import urllib.request
import urllib.error

url = "https://vdewakf5xsmy.space.minimax.io"
try:
    response = urllib.request.urlopen(url, timeout=10)
    status = response.status
    html = response.read().decode('utf-8')
    
    print(f"Status Code: {status}")
    print(f"Content Length: {len(html)} bytes")
    print("\nFirst 800 characters:")
    print(html[:800])
    print("\n\nChecking for key elements:")
    print(f"- Has <div id='root'>: {'id=\"root\"' in html or 'id=root' in html}")
    print(f"- Has script tags: {'<script' in html}")
    print(f"- Has STOCKON text: {'STOCKON' in html or 'stockon' in html.lower()}")
    print(f"- Has React: {'react' in html.lower()}")
    print(f"- Has assets: {'assets/' in html}")
    
except Exception as e:
    print(f"Error: {e}")
