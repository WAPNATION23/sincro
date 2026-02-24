# Generates 3 phone screenshots for Google Play listing.
# Output:
# - PLAYSTORE_UPLOAD_READY
# - assets/playstore/screenshots/generated

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$root = $PSScriptRoot
$sourceIconPath = Join-Path $root 'assets\icon.png'
$readyDir = Join-Path $root 'PLAYSTORE_UPLOAD_READY'
$screenshotsDir = Join-Path $root 'assets\playstore\screenshots\generated'

New-Item -ItemType Directory -Path $readyDir -Force | Out-Null
New-Item -ItemType Directory -Path $screenshotsDir -Force | Out-Null

function New-RoundedRectPath {
  param(
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$Height,
    [int]$Radius
  )

  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $diameter = $Radius * 2

  $path.AddArc($X, $Y, $diameter, $diameter, 180, 90)
  $path.AddArc($X + $Width - $diameter, $Y, $diameter, $diameter, 270, 90)
  $path.AddArc($X + $Width - $diameter, $Y + $Height - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($X, $Y + $Height - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()

  return $path
}

function Draw-MockCards {
  param(
    [System.Drawing.Graphics]$Graphics,
    [int]$X,
    [int]$Y,
    [string[]]$Items,
    [System.Drawing.Color]$CardColor,
    [System.Drawing.Color]$TextColor
  )

  $font = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $textBrush = New-Object System.Drawing.SolidBrush($TextColor)
  $cardBrush = New-Object System.Drawing.SolidBrush($CardColor)

  try {
    $offsetY = 0
    foreach ($item in $Items) {
      $cardPath = New-RoundedRectPath -X $X -Y ($Y + $offsetY) -Width 500 -Height 96 -Radius 24
      $Graphics.FillPath($cardBrush, $cardPath)
      $cardPath.Dispose()

      $Graphics.DrawString($item, $font, $textBrush, $X + 26, $Y + $offsetY + 30)
      $offsetY += 114
    }
  }
  finally {
    $font.Dispose()
    $textBrush.Dispose()
    $cardBrush.Dispose()
  }
}

function New-PhoneScreenshot {
  param(
    [string]$DestinationPath,
    [string]$Title,
    [string]$Subtitle,
    [string[]]$Items,
    [string]$ColorA,
    [string]$ColorB,
    [string]$Accent
  )

  $width = 1080
  $height = 1920
  $bitmap = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)

  try {
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $bgRect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      $bgRect,
      [System.Drawing.ColorTranslator]::FromHtml($ColorA),
      [System.Drawing.ColorTranslator]::FromHtml($ColorB),
      90
    )
    $graphics.FillRectangle($bgBrush, $bgRect)
    $bgBrush.Dispose()

    $shapeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(24, 255, 255, 255))
    $graphics.FillEllipse($shapeBrush, -200, -180, 520, 520)
    $graphics.FillEllipse($shapeBrush, 790, 1420, 420, 420)
    $shapeBrush.Dispose()

    $icon = [System.Drawing.Image]::FromFile($sourceIconPath)
    try {
      $graphics.DrawImage($icon, 430, 70, 220, 220)
    }
    finally {
      $icon.Dispose()
    }

    $titleFont = New-Object System.Drawing.Font('Segoe UI', 68, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $subFont = New-Object System.Drawing.Font('Segoe UI', 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $labelFont = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 255, 255, 255))

    $sfCenter = New-Object System.Drawing.StringFormat
    $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center

    $graphics.DrawString($Title, $titleFont, $white, [float]($width / 2), 325, $sfCenter)
    $graphics.DrawString($Subtitle, $subFont, $muted, [float]($width / 2), 412, $sfCenter)

    $titleFont.Dispose()
    $subFont.Dispose()
    $sfCenter.Dispose()

    $phonePath = New-RoundedRectPath -X 220 -Y 520 -Width 640 -Height 1200 -Radius 62
    $phoneBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 15, 23, 42))
    $graphics.FillPath($phoneBrush, $phonePath)
    $phoneBrush.Dispose()
    $phonePath.Dispose()

    $screenPath = New-RoundedRectPath -X 248 -Y 560 -Width 584 -Height 1124 -Radius 42
    $screenBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 248, 250, 252))
    $graphics.FillPath($screenBrush, $screenPath)
    $screenBrush.Dispose()
    $screenPath.Dispose()

    $accentBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($Accent))
    $accentPath = New-RoundedRectPath -X 248 -Y 560 -Width 584 -Height 166 -Radius 42
    $graphics.FillPath($accentBrush, $accentPath)
    $accentBrush.Dispose()
    $accentPath.Dispose()

    $graphics.DrawString('Sincro', $labelFont, $white, 500, 620)

    Draw-MockCards -Graphics $graphics -X 290 -Y 770 -Items $Items `
      -CardColor ([System.Drawing.Color]::FromArgb(255, 226, 232, 240)) `
      -TextColor ([System.Drawing.Color]::FromArgb(255, 31, 41, 55))

    $pillPath = New-RoundedRectPath -X 346 -Y 1520 -Width 390 -Height 88 -Radius 42
    $pillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($Accent))
    $graphics.FillPath($pillBrush, $pillPath)
    $pillBrush.Dispose()
    $pillPath.Dispose()

    $graphics.DrawString('Ver mas', $labelFont, $white, 470, 1543)

    $labelFont.Dispose()
    $white.Dispose()
    $muted.Dispose()

    $bitmap.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
  }
  finally {
    $graphics.Dispose()
    $bitmap.Dispose()
  }
}

$itemsUbicacion = @(
  'Ubicacion en tiempo real',
  'Distancia entre ambos',
  'Navegacion con un toque'
)

$itemsMusica = @(
  'Escucha YouTube en pareja',
  'Sincroniza play y pausa',
  'Sesion DJ compartida'
)

$itemsJuegos = @(
  'Gusano Battle en vivo',
  'Retos divertidos juntos',
  'Compite y acumulen puntos'
)

$shot1 = Join-Path $readyDir 'phone-6-ubicacion.png'
$shot2 = Join-Path $readyDir 'phone-7-escucha-juntos.png'
$shot3 = Join-Path $readyDir 'phone-8-mini-juegos.png'

New-PhoneScreenshot -DestinationPath $shot1 `
  -Title 'Ubicacion en Pareja' `
  -Subtitle 'Siempre conectados' `
  -Items $itemsUbicacion `
  -ColorA '#1E3A8A' -ColorB '#0F766E' -Accent '#0891B2'

New-PhoneScreenshot -DestinationPath $shot2 `
  -Title 'Escucha Juntos' `
  -Subtitle 'Musica y videos sincronizados' `
  -Items $itemsMusica `
  -ColorA '#312E81' -ColorB '#BE185D' -Accent '#8B5CF6'

New-PhoneScreenshot -DestinationPath $shot3 `
  -Title 'Mini Juegos' `
  -Subtitle 'Diversion para dos' `
  -Items $itemsJuegos `
  -ColorA '#7C2D12' -ColorB '#9A3412' -Accent '#EA580C'

Copy-Item $shot1 (Join-Path $screenshotsDir 'phone-6-ubicacion.png') -Force
Copy-Item $shot2 (Join-Path $screenshotsDir 'phone-7-escucha-juntos.png') -Force
Copy-Item $shot3 (Join-Path $screenshotsDir 'phone-8-mini-juegos.png') -Force

Write-Host 'Screenshots creados:' -ForegroundColor Green
Get-ChildItem $readyDir -File -Filter 'phone-*.png' | Sort-Object Name | ForEach-Object {
  Write-Host " - $($_.Name)"
}
