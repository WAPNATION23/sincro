# Generates tablet screenshots for Google Play:
# - 7-inch set (1920x1200)
# - 10-inch set (2560x1600)
# Output:
# - PLAYSTORE_UPLOAD_READY
# - assets/playstore/screenshots/generated

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$root = $PSScriptRoot
$sourceIconPath = Join-Path $root 'assets\icon.png'
$readyDir = Join-Path $root 'PLAYSTORE_UPLOAD_READY'
$generatedDir = Join-Path $root 'assets\playstore\screenshots\generated'

New-Item -ItemType Directory -Path $readyDir -Force | Out-Null
New-Item -ItemType Directory -Path $generatedDir -Force | Out-Null

function New-RoundedRectPath {
  param(
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$Height,
    [int]$Radius
  )

  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $Radius * 2
  $path.AddArc($X, $Y, $d, $d, 180, 90)
  $path.AddArc($X + $Width - $d, $Y, $d, $d, 270, 90)
  $path.AddArc($X + $Width - $d, $Y + $Height - $d, $d, $d, 0, 90)
  $path.AddArc($X, $Y + $Height - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-TabletCards {
  param(
    [System.Drawing.Graphics]$Graphics,
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$CardHeight,
    [int]$Gap,
    [string[]]$Items
  )

  $font = New-Object System.Drawing.Font('Segoe UI', 40, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 226, 232, 240))
  $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 31, 41, 55))

  try {
    $offset = 0
    foreach ($item in $Items) {
      $path = New-RoundedRectPath -X $X -Y ($Y + $offset) -Width $Width -Height $CardHeight -Radius 26
      $Graphics.FillPath($cardBrush, $path)
      $path.Dispose()
      $Graphics.DrawString($item, $font, $textBrush, $X + 30, $Y + $offset + 28)
      $offset += ($CardHeight + $Gap)
    }
  }
  finally {
    $font.Dispose()
    $cardBrush.Dispose()
    $textBrush.Dispose()
  }
}

function New-TabletScreenshot {
  param(
    [string]$DestinationPath,
    [int]$Width,
    [int]$Height,
    [string]$Title,
    [string]$Subtitle,
    [string[]]$Items,
    [string]$ColorA,
    [string]$ColorB,
    [string]$Accent
  )

  $bmp = New-Object System.Drawing.Bitmap($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)

  try {
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $rect = New-Object System.Drawing.Rectangle(0, 0, $Width, $Height)
    $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      $rect,
      [System.Drawing.ColorTranslator]::FromHtml($ColorA),
      [System.Drawing.ColorTranslator]::FromHtml($ColorB),
      18
    )
    $g.FillRectangle($bg, $rect)
    $bg.Dispose()

    $shapeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(26, 255, 255, 255))
    $g.FillEllipse($shapeBrush, -180, -220, 560, 560)
    $g.FillEllipse($shapeBrush, $Width - 340, $Height - 240, 480, 480)
    $shapeBrush.Dispose()

    $tabletX = [int]($Width * 0.08)
    $tabletY = [int]($Height * 0.10)
    $tabletW = [int]($Width * 0.84)
    $tabletH = [int]($Height * 0.80)

    $tabletPath = New-RoundedRectPath -X $tabletX -Y $tabletY -Width $tabletW -Height $tabletH -Radius 62
    $tabletBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 15, 23, 42))
    $g.FillPath($tabletBrush, $tabletPath)
    $tabletBrush.Dispose()
    $tabletPath.Dispose()

    $screenMargin = [int]($tabletW * 0.035)
    $screenX = $tabletX + $screenMargin
    $screenY = $tabletY + $screenMargin
    $screenW = $tabletW - ($screenMargin * 2)
    $screenH = $tabletH - ($screenMargin * 2)

    $screenPath = New-RoundedRectPath -X $screenX -Y $screenY -Width $screenW -Height $screenH -Radius 44
    $screenBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 248, 250, 252))
    $g.FillPath($screenBrush, $screenPath)
    $screenBrush.Dispose()
    $screenPath.Dispose()

    $topH = [int]($screenH * 0.22)
    $topPath = New-RoundedRectPath -X $screenX -Y $screenY -Width $screenW -Height $topH -Radius 44
    $topBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($Accent))
    $g.FillPath($topBrush, $topPath)
    $topBrush.Dispose()
    $topPath.Dispose()

    $icon = [System.Drawing.Image]::FromFile($sourceIconPath)
    try {
      $iconSize = [int]($topH * 0.56)
      $g.DrawImage($icon, $screenX + 34, $screenY + 28, $iconSize, $iconSize)
    }
    finally {
      $icon.Dispose()
    }

    $titleFont = New-Object System.Drawing.Font('Segoe UI', 72, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $subFont = New-Object System.Drawing.Font('Segoe UI', 38, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $chipFont = New-Object System.Drawing.Font('Segoe UI', 36, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(228, 255, 255, 255))

    $g.DrawString($Title, $titleFont, $white, $screenX + 240, $screenY + 24)
    $g.DrawString($Subtitle, $subFont, $muted, $screenX + 242, $screenY + 112)

    $cardsX = $screenX + 52
    $cardsY = $screenY + $topH + 44
    $cardsW = [int]($screenW * 0.58)
    $cardH = [int]($screenH * 0.14)
    Draw-TabletCards -Graphics $g -X $cardsX -Y $cardsY -Width $cardsW -CardHeight $cardH -Gap 20 -Items $Items

    $badgeW = [int]($screenW * 0.28)
    $badgeH = [int]($screenH * 0.17)
    $badgeX = $screenX + $screenW - $badgeW - 48
    $badgeY = $screenY + $topH + 56
    $badgePath = New-RoundedRectPath -X $badgeX -Y $badgeY -Width $badgeW -Height $badgeH -Radius 36
    $badgeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 219, 234, 254))
    $g.FillPath($badgeBrush, $badgePath)
    $badgeBrush.Dispose()
    $badgePath.Dispose()

    $badgeTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 30, 64, 175))
    $g.DrawString('Sincro', $chipFont, $badgeTextBrush, $badgeX + 36, $badgeY + 26)
    $badgeTextBrush.Dispose()

    $ctaW = [int]($screenW * 0.30)
    $ctaH = [int]($screenH * 0.12)
    $ctaX = $screenX + $screenW - $ctaW - 56
    $ctaY = $screenY + $screenH - $ctaH - 58
    $ctaPath = New-RoundedRectPath -X $ctaX -Y $ctaY -Width $ctaW -Height $ctaH -Radius 36
    $ctaBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($Accent))
    $g.FillPath($ctaBrush, $ctaPath)
    $ctaBrush.Dispose()
    $ctaPath.Dispose()
    $g.DrawString('Ver app', $chipFont, $white, $ctaX + 56, $ctaY + 24)

    $titleFont.Dispose()
    $subFont.Dispose()
    $chipFont.Dispose()
    $white.Dispose()
    $muted.Dispose()

    $bmp.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
  }
  finally {
    $g.Dispose()
    $bmp.Dispose()
  }
}

$screens = @(
  @{
    Suffix   = 'calendario'
    Title    = 'Calendario Compartido'
    Subtitle = 'Eventos y fechas de pareja'
    Items    = @('Agenda sincronizada', 'Recordatorios importantes', 'Fechas especiales')
    A        = '#1D4ED8'
    B        = '#7C3AED'
    Accent   = '#4F46E5'
  },
  @{
    Suffix   = 'finanzas'
    Title    = 'Finanzas en Pareja'
    Subtitle = 'Gastos y metas en equipo'
    Items    = @('Balance automatico', 'Historial de gastos', 'Metas de ahorro')
    A        = '#065F46'
    B        = '#0F766E'
    Accent   = '#059669'
  },
  @{
    Suffix   = 'chat-media'
    Title    = 'Chat, Musica y Videos'
    Subtitle = 'Comunicacion completa'
    Items    = @('Mensajes y fotos', 'Escucha juntos en vivo', 'Videos sincronizados')
    A        = '#7E22CE'
    B        = '#BE185D'
    Accent   = '#A21CAF'
  }
)

foreach ($screen in $screens) {
  $name7 = "tablet-7in-$($screen.Suffix).png"
  $name10 = "tablet-10in-$($screen.Suffix).png"

  $path7 = Join-Path $readyDir $name7
  $path10 = Join-Path $readyDir $name10

  New-TabletScreenshot -DestinationPath $path7 -Width 1920 -Height 1200 `
    -Title $screen.Title -Subtitle $screen.Subtitle -Items $screen.Items `
    -ColorA $screen.A -ColorB $screen.B -Accent $screen.Accent

  New-TabletScreenshot -DestinationPath $path10 -Width 2560 -Height 1600 `
    -Title $screen.Title -Subtitle $screen.Subtitle -Items $screen.Items `
    -ColorA $screen.A -ColorB $screen.B -Accent $screen.Accent

  Copy-Item $path7 (Join-Path $generatedDir $name7) -Force
  Copy-Item $path10 (Join-Path $generatedDir $name10) -Force
}

Write-Host 'Tablet screenshots creados:' -ForegroundColor Green
Get-ChildItem $readyDir -File -Filter 'tablet-*.png' | Sort-Object Name | ForEach-Object {
  Write-Host " - $($_.Name)"
}
