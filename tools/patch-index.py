"""يضيف ملفات PWA لصفحة index.html (بيشتغل مرة واحدة، ولو اتشغل تاني مش بيكرر)"""
p = "index.html"
s = open(p, encoding="utf-8").read()
before = s


def sub(old, new):
    global s
    if old in s and new not in s:
        s = s.replace(old, new, 1)


sub(
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta name="robots" content="noindex, follow">\n<!-- نسخة تجريبية من موقع الصورة الرسمية: PWA -->',
)

sub(
    '<meta name="theme-color" content="#1d1e1f">',
    '<meta name="theme-color" content="#1d1e1f">\n'
    '<link rel="manifest" href="manifest.json">\n'
    '<meta name="application-name" content="صورة رسمية">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="صورة رسمية">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
    '<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">',
)

sub(
    '<link rel="stylesheet" href="style.css">',
    '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="pwa.css">',
)

sub(
    '<script type="module" src="mount.js"></script>',
    '<script type="module" src="mount.js"></script>\n<script src="pwa.js" defer></script>',
)

if s != before:
    open(p, "w", encoding="utf-8").write(s)
    print("index.html patched")
else:
    print("index.html already patched")
