# รวม src + รูปชิ้นส่วน + ฟอนต์ ให้เป็นไฟล์เดียว: ..\iHeartQuest.html
#   powershell -ExecutionPolicy Bypass -File src\build.ps1
param([string]$Out, [string]$TestJs)
Add-Type -AssemblyName System.Drawing
$src = $PSScriptRoot; $root = Split-Path $src
if (-not $Out) { $Out = Join-Path $root 'iHeartQuest.html' }
$u = New-Object Text.UTF8Encoding $false
function Read-Src($n) { [IO.File]::ReadAllText((Join-Path $src $n), $u) }
function Get-B64($p) { [Convert]::ToBase64String([IO.File]::ReadAllBytes($p)) }
$a = New-Object Collections.Generic.List[string]
# รูปที่ใช้แทนรูปเดิม (รหัสชิ้นในเกมยังเป็นเลขเดิม งานที่บันทึกไว้จึงไม่เสีย)
$swap = @{ '52' = '54 TAPVR new-01.png'; '53' = '54 TAPVR new-02.png' }
foreach ($f in Get-ChildItem $root -Filter '*.png' | Where-Object { $_.Name -match '^\d\d ' } | Sort-Object Name) {
  $id = $f.Name.Substring(0,2); if ($swap.Values -contains $f.Name) { continue }
  $p = if ($swap[$id]) { Join-Path $root $swap[$id] } else { $f.FullName }
  $a.Add("'" + $id + "':'data:image/png;base64," + (Get-B64 $p) + "'")
}
$i = [Drawing.Image]::FromFile((Join-Path $root 'Logo HeartQuest-01.png'))
$b = New-Object Drawing.Bitmap 1000, ([int](1000 * $i.Height / $i.Width))
$g = [Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($i, 0, 0, $b.Width, $b.Height)
$m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose(); $i.Dispose()
$a.Add("logo:'data:image/png;base64," + [Convert]::ToBase64String($m.ToArray()) + "'")
$fonts = ''
foreach ($w in 400, 700) { foreach ($s in 'thai', 'latin') {
  $r = if ($s -eq 'thai') { 'U+0E01-0E5B,U+200C-200D,U+25CC' } else { 'U+0000-00FF,U+2000-206F,U+2190-2193' }
  $fonts += "@font-face{font-family:Mali;font-weight:$w;font-display:swap;unicode-range:$r;src:url(data:font/woff2;base64,$(Get-B64 (Join-Path $src "fonts\mali-$s-$w.woff2"))) format('woff2')}`n"
} }
$app = Read-Src 'app.js'
if ($TestJs) { $app = $app.Replace('/*TEST*/', [IO.File]::ReadAllText($TestJs, $u)) }
$html = (Read-Src 'template.html').Replace('/*FONTS*/', $fonts).Replace('/*CSS*/', (Read-Src 'style.css')).Replace('/*LEARN*/', (Read-Src 'learn.html')).Replace('/*ASSETS*/', "const ASSETS={`n" + ($a -join ",`n") + "`n};").Replace('/*DATA*/', (Read-Src 'data.js')).Replace('/*APP*/', $app)
[IO.File]::WriteAllText($Out, $html, $u)
"$Out  $([math]::Round((Get-Item $Out).Length/1KB)) KB"
