# Generates Play Console graphics from the existing app icon.
# Output folder: assets/playstore/generated

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$root = $PSScriptRoot
$sourceIconPath = Join-Path $root 'assets\icon.png'
$outputDir = Join-Path $root 'assets\playstore\generated'

if (-not (Test-Path $sourceIconPath)) {
  throw "No se encontró el icono base en: $sourceIconPath"
}

New-Item -ItemType Directory -Path $outputDir -Force | Out-Null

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

function New-ResizedPng {
  param(
    [string]$SourcePath,
    [string]$DestinationPath,
    [int]$Width,
    [int]$Height
  )

  $source = [System.Drawing.Image]::FromFile($SourcePath)
  try {
    $bitmap = New-Object System.Drawing.Bitmap($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.Clear([System.Drawing.Color]::Transparent)
      $graphics.DrawImage($source, 0, 0, $Width, $Height)
    }
    finally {
      $graphics.Dispose()
    }

    $bitmap.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
  }
  finally {
    $source.Dispose()
  }
}

function New-FeatureGraphic {
  param(
    [string]$SourceIconPath,
    [string]$DestinationPath
  )

  $width = 1024
  $height = 500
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
      [System.Drawing.ColorTranslator]::FromHtml('#4F46E5'),
      [System.Drawing.ColorTranslator]::FromHtml('#EC4899'),
      18
    )
    $graphics.FillRectangle($bgBrush, $bgRect)
    $bgBrush.Dispose()

    $shapeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(30, 255, 255, 255))
    $graphics.FillEllipse($shapeBrush, -110, -180, 420, 420)
    $graphics.FillEllipse($shapeBrush, 740, 190, 380, 380)
    $shapeBrush.Dispose()

    $panelPath = New-RoundedRectPath -X 450 -Y 62 -Width 530 -Height 376 -Radius 30
    $panelBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(38, 255, 255, 255))
    $graphics.FillPath($panelBrush, $panelPath)
    $panelBrush.Dispose()
    $panelPath.Dispose()

    $icon = [System.Drawing.Image]::FromFile($SourceIconPath)
    try {
      $iconSize = 220
      $iconX = 120
      $iconY = 140
      $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(70, 0, 0, 0))
      $graphics.FillEllipse($shadowBrush, $iconX + 10, $iconY + 12, $iconSize, $iconSize)
      $shadowBrush.Dispose()
      $graphics.DrawImage($icon, $iconX, $iconY, $iconSize, $iconSize)
    }
    finally {
      $icon.Dispose()
    }

    $fontTitle = New-Object System.Drawing.Font('Segoe UI', 64, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontSubtitle = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $fontBullet = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $fontBrand = New-Object System.Drawing.Font('Segoe UI', 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 255, 255, 255))

    $graphics.DrawString('SINCRO', $fontTitle, $white, 450, 88)
    $graphics.DrawString('Tu agenda de pareja', $fontSubtitle, $muted, 454, 170)

    $bullets = @(
      'Calendario y listas compartidas',
      'Chat privado con fotos',
      'Gastos y metas en pareja',
      'Musica y videos sincronizados'
    )

    $y = 236
    foreach ($line in $bullets) {
      $graphics.DrawString("• $line", $fontBullet, $white, 460, $y)
      $y += 48
    }

    $graphics.DrawString('WaapNation', $fontBrand, $muted, 760, 418)

    $fontTitle.Dispose()
    $fontSubtitle.Dispose()
    $fontBullet.Dispose()
    $fontBrand.Dispose()
    $white.Dispose()
    $muted.Dispose()

    $bitmap.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
  }
  finally {
    $graphics.Dispose()
    $bitmap.Dispose()
  }
}

function New-TvBanner {
  param(
    [string]$SourceIconPath,
    [string]$DestinationPath
  )

  $width = 1280
  $height = 720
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
      [System.Drawing.ColorTranslator]::FromHtml('#1E1B4B'),
      [System.Drawing.ColorTranslator]::FromHtml('#7C3AED'),
      20
    )
    $graphics.FillRectangle($bgBrush, $bgRect)
    $bgBrush.Dispose()

    $shapeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(25, 255, 255, 255))
    $graphics.FillEllipse($shapeBrush, -200, -120, 480, 480)
    $graphics.FillEllipse($shapeBrush, 1000, 420, 360, 360)
    $shapeBrush.Dispose()

    $icon = [System.Drawing.Image]::FromFile($SourceIconPath)
    try {
      $iconSize = 280
      $iconX = 150
      $iconY = 220
      $graphics.DrawImage($icon, $iconX, $iconY, $iconSize, $iconSize)
    }
    finally {
      $icon.Dispose()
    }

    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(220, 255, 255, 255))
    $fontTitle = New-Object System.Drawing.Font('Segoe UI', 88, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fontSub = New-Object System.Drawing.Font('Segoe UI', 36, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

    $graphics.DrawString('SINCRO', $fontTitle, $white, 480, 250)
    $graphics.DrawString('Organiza y sincroniza tu vida en pareja', $fontSub, $muted, 490, 360)

    $fontTitle.Dispose()
    $fontSub.Dispose()
    $white.Dispose()
    $muted.Dispose()

    $bitmap.Save($DestinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
  }
  finally {
    $graphics.Dispose()
    $bitmap.Dispose()
  }
}

New-ResizedPng -SourcePath $sourceIconPath -DestinationPath (Join-Path $outputDir 'icon-512.png') -Width 512 -Height 512
New-ResizedPng -SourcePath $sourceIconPath -DestinationPath (Join-Path $outputDir 'icon-192.png') -Width 192 -Height 192
New-ResizedPng -SourcePath $sourceIconPath -DestinationPath (Join-Path $outputDir 'icon-180.png') -Width 180 -Height 180
New-ResizedPng -SourcePath $sourceIconPath -DestinationPath (Join-Path $outputDir 'icon-167.png') -Width 167 -Height 167
New-ResizedPng -SourcePath $sourceIconPath -DestinationPath (Join-Path $outputDir 'icon-152.png') -Width 152 -Height 152

New-FeatureGraphic -SourceIconPath $sourceIconPath -DestinationPath (Join-Path $outputDir 'feature-graphic-1024x500.png')
New-TvBanner -SourceIconPath $sourceIconPath -DestinationPath (Join-Path $outputDir 'tv-banner-1280x720.png')

Write-Host 'Assets generados correctamente:' -ForegroundColor Green
Get-ChildItem $outputDir -File | Sort-Object Name | ForEach-Object {
  Write-Host " - $($_.Name)"
}
