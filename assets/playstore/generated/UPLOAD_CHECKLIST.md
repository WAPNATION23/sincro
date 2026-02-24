# Play Console Upload Checklist

## Required for Google Play (phone app)

1. App icon (512x512 PNG)
File: `assets/playstore/generated/icon-512.png`

2. Feature graphic (1024x500 PNG, no transparency issues)
File: `assets/playstore/generated/feature-graphic-1024x500.png`

## Optional (only if your app supports those devices)

1. Android TV banner (1280x720)
File: `assets/playstore/generated/tv-banner-1280x720.png`

## Extra icons generated for other ecosystems

- `assets/playstore/generated/icon-192.png`
- `assets/playstore/generated/icon-180.png`
- `assets/playstore/generated/icon-167.png`
- `assets/playstore/generated/icon-152.png`

## Regenerate assets

Run:

```powershell
powershell -ExecutionPolicy Bypass -File .\generate-playstore-logos.ps1
```
