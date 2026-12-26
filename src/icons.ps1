# Makes the home-screen icons from ..\icon-01.png:  powershell -ExecutionPolicy Bypass -File src\icons.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot
$src = [Drawing.Image]::FromFile((Join-Path $root 'icon-01.png'))
function New-Copy($w) {
  $t = New-Object Drawing.Bitmap $w, $w, ([Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $h = [Drawing.Graphics]::FromImage($t); $h.InterpolationMode = 'HighQualityBicubic'; $h.PixelOffsetMode = 'HighQuality'
  $h.Clear([Drawing.Color]::FromArgb(226, 208, 170))
  $a = New-Object Drawing.Imaging.ImageAttributes; $a.SetWrapMode('TileFlipXY')
  $h.DrawImage($src, (New-Object Drawing.Rectangle 0, 0, $w, $w), 0, 0, $src.Width, $src.Height, 'Pixel', $a)
  $h.Dispose(); $t
}
function Save-Png($b, $name) { $b.Save((Join-Path $root "icons\$name.png"), [Drawing.Imaging.ImageFormat]::Png); $b.Dispose() }
Save-Png (New-Copy 180) 'apple-touch-icon'
Save-Png (New-Copy 192) 'icon-192'
Save-Png (New-Copy 512) 'icon-512'
# Android crops this one to a circle or rounded shape, so the heart is smaller and
# the margin repeats only the outer strip of kraft paper (no heart pieces in it)
$size = 512; $w = 420; $o = 46; $strip = 26
$t = New-Copy $w; $b = New-Object Drawing.Bitmap $size, $size, ([Drawing.Imaging.PixelFormat]::Format24bppRgb)
$map = foreach ($i in 0..($size - 1)) {
  $u = $i - $o; $over = if ($u -lt 0) { -$u - 1 } elseif ($u -ge $w) { $u - $w } else { -1 }
  if ($over -ge 0) { $m = $over % (2 * $strip); if ($m -ge $strip) { $m = 2 * $strip - 1 - $m }; if ($u -lt 0) { $m } else { $w - 1 - $m } } else { $u }
}
for ($y = 0; $y -lt $size; $y++) { for ($x = 0; $x -lt $size; $x++) { $b.SetPixel($x, $y, $t.GetPixel($map[$x], $map[$y])) } }
Save-Png $b 'icon-maskable-512'; $t.Dispose(); $src.Dispose()
