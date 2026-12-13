# TYRANT art — drawn procedurally in code (System.Drawing), same approach as the game.
# Run: powershell -ExecutionPolicy Bypass -File .\art\make-art.ps1
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$rand = New-Object System.Random 42

function C($r,$g,$b,$a=255){ [System.Drawing.Color]::FromArgb($a,$r,$g,$b) }
$PAL = New-Object 'System.Collections.Generic.Dictionary[string,System.Drawing.Color]' ([System.StringComparer]::Ordinal)
$PAL['C']=(C 64 200 235); $PAL['c']=(C 125 240 255); $PAL['W']=(C 235 250 255); $PAL['B']=(C 28 90 140)
$PAL['b']=(C 16 48 84);  $PAL['O']=(C 255 138 60);  $PAL['o']=(C 255 200 90);  $PAL['R']=(C 226 62 62)
$PAL['r']=(C 255 110 110); $PAL['G']=(C 84 200 110); $PAL['g']=(C 140 230 160); $PAL['Y']=(C 255 210 70)
$PAL['P']=(C 200 90 255); $PAL['p']=(C 255 90 200); $PAL['S']=(C 150 160 175); $PAL['s']=(C 90 100 115)
$PAL['D']=(C 52 58 70);  $PAL['K']=(C 20 24 32);    $PAL['E']=(C 120 128 145); $PAL['T']=(C 196 178 120)

$SHIP = @(
".......cc.......",
".......cc.......",
"......cWWc......",
"......cWWc......",
".....cBBBBc.....",
"....CBbbbbBC....",
"....BBBBBBBB....",
"...CBBBBBBBBC...",
"..CCBBBBBBBBCC..",
".CCBBBBBBBBBBCC.",
".CBB.BBBBBB.BBC.",
"CBB...BBBB...BBC",
"C....BBBBBB....C",
".....BBBBBB.....",
"......OOOO......",
".......oo.......")

$DRONE_R = @(
".....RRRRRR.....",
"...RRRRRRRRRR...",
"..RRWWRRRRWWRR..",
".RRRRRRRRRRRRRR.",
".RRRRRRRRRRRRRR.",
"..RRRRRRRRRRRR..",
"...R..RRRR..R...",
"....R.R..R.R....",
"....R......R....")

$DRONE_G = @(
".....GGGGGG.....",
"...GGGGGGGGGG...",
"..GGwwGGGGwwGG..",
".GGGGGGGGGGGGGG.",
".GGGGGGGGGGGGGG.",
"..GGGGGGGGGGGG..",
"...G..GGGG..G...",
"....G.G..G.G....") -replace 'w','W'

function New-Canvas($w,$h){
    $bmp = New-Object System.Drawing.Bitmap $w,$h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'None'
    $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.Rectangle]::new(0,0,$w,$h), (C 7 22 40), (C 3 5 9), 90)
    $g.FillRectangle($grad,0,0,$w,$h); $grad.Dispose()
    return @($bmp,$g)
}
function Stars($g,$w,$h,$n){
    $br = [System.Drawing.Brushes]::White
    for($i=0;$i -lt $n;$i++){ $g.FillRectangle($br, $rand.Next(0,$w), $rand.Next(0,$h), 2, 2) }
}
function Terrain($g,$w,$top,$h){
    $cols = @((C 56 48 34),(C 72 62 40),(C 44 38 26),(C 84 70 44))
    $base = New-Object System.Drawing.SolidBrush (C 40 34 24)
    $g.FillRectangle($base,0,$top,$w,$h-$top); $base.Dispose()
    $y = $top
    while($y -lt $h){
        $bh = $rand.Next(18,44)
        $brush = New-Object System.Drawing.SolidBrush $cols[$rand.Next(0,$cols.Count)]
        $pts = @()
        $x = 0
        while($x -le $w){ $pts += [System.Drawing.Point]::new($x, $y + $rand.Next(-8,9)); $x += $rand.Next(40,110) }
        $pts += [System.Drawing.Point]::new($w,$y+$bh); $pts += [System.Drawing.Point]::new(0,$y+$bh)
        $g.FillPolygon($brush,[System.Drawing.Point[]]$pts); $brush.Dispose()
        $y += $bh
    }
    for($i=0;$i -lt 260;$i++){
        $b2 = New-Object System.Drawing.SolidBrush $cols[$rand.Next(0,$cols.Count)]
        $g.FillRectangle($b2, $rand.Next(0,$w), $rand.Next($top,$h), $rand.Next(3,9), $rand.Next(2,5)); $b2.Dispose()
    }
}
function Sprite($g,$map,$ox,$oy,$px){
    for($row=0;$row -lt $map.Count;$row++){
        $line = $map[$row]
        for($col=0;$col -lt $line.Length;$col++){
            $ch = $line[$col].ToString()
            if($PAL.ContainsKey($ch)){
                $br = New-Object System.Drawing.SolidBrush $PAL[$ch]
                $g.FillRectangle($br, $ox+$col*$px, $oy+$row*$px, $px, $px); $br.Dispose()
            }
        }
    }
}
function GlowDot($g,$x,$y,$s,$col){
    $b1 = New-Object System.Drawing.SolidBrush (C $col.R $col.G $col.B 70)
    $g.FillEllipse($b1,$x-$s,$y-$s,$s*2,$s*2); $b1.Dispose()
    $b2 = New-Object System.Drawing.SolidBrush $col
    $g.FillEllipse($b2,$x-$s/2,$y-$s/2,$s,$s); $b2.Dispose()
}
function Bullets($g,$x0,$y0,$x1,$y1,$n){
    $cols = @((C 255 90 200),(C 255 160 60),(C 125 240 255),(C 255 230 120))
    for($i=0;$i -lt $n;$i++){
        $t = $rand.NextDouble()
        $x = [int]($x0 + ($x1-$x0)*$t + $rand.Next(-14,15))
        $y = [int]($y0 + ($y1-$y0)*$t)
        GlowDot $g $x $y ($rand.Next(4,9)) $cols[$rand.Next(0,$cols.Count)]
    }
}
function Explosion($g,$cx,$cy,$r){
    $cols = @((C 255 240 200),(C 255 200 90),(C 255 138 60),(C 226 62 62),(C 90 95 110))
    for($i=0;$i -lt 90;$i++){
        $a = $rand.NextDouble()*6.283; $d = $rand.NextDouble()*$r
        $x = [int]($cx + [Math]::Cos($a)*$d); $y = [int]($cy + [Math]::Sin($a)*$d*0.7)
        $s = $rand.Next(3,10)
        $br = New-Object System.Drawing.SolidBrush $cols[$rand.Next(0,$cols.Count)]
        $g.FillRectangle($br,$x,$y,$s,$s); $br.Dispose()
    }
}
function Title($g,$text,$cx,$cy,$size){
    $font = New-Object System.Drawing.Font("Consolas", $size, [System.Drawing.FontStyle]::Bold)
    $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $rect = [System.Drawing.RectangleF]::new($cx-600,$cy+7,1200,220)
    $dark = New-Object System.Drawing.SolidBrush (C 0 60 90 180)
    $cyan = New-Object System.Drawing.SolidBrush (C 110 235 255)
    $g.DrawString($text,$font,$dark,$rect,$sf)
    $rect2 = [System.Drawing.RectangleF]::new($cx-600,$cy,1200,220)
    $g.DrawString($text,$font,$cyan,$rect2,$sf)
    $font.Dispose()
}
function Sub($g,$text,$cx,$cy,$size,$col){
    $font = New-Object System.Drawing.Font("Consolas", $size, [System.Drawing.FontStyle]::Bold)
    $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $br = New-Object System.Drawing.SolidBrush $col
    $g.DrawString($text,$font,$br,[System.Drawing.RectangleF]::new($cx-600,$cy,1200,60),$sf)
    $font.Dispose(); $br.Dispose()
}
function Boss($g,$cx,$cy,$s){
    $w = 34*$s; $hgt = 10*$s
    $body = New-Object System.Drawing.SolidBrush (C 62 70 86)
    $dark = New-Object System.Drawing.SolidBrush (C 34 40 52)
    $g.FillRectangle($body,$cx-$w/2,$cy,$w,$hgt)
    $g.FillRectangle($dark,$cx-$w/2,$cy+$hgt-2*$s,$w,2*$s)
    $g.FillRectangle($body,$cx-6*$s,$cy-3*$s,12*$s,3*$s)
    $pod = New-Object System.Drawing.SolidBrush (C 52 60 76)
    $g.FillRectangle($pod,$cx-$w/2-2*$s,$cy+2*$s,5*$s,$hgt-2*$s)
    $g.FillRectangle($pod,$cx+$w/2-3*$s,$cy+2*$s,5*$s,$hgt-2*$s); $pod.Dispose()
    foreach($tx in @(($cx - (12*$s)), ($cx + (12*$s)))){
        $tb = New-Object System.Drawing.SolidBrush (C 88 98 118)
        $g.FillEllipse($tb,$tx-4*$s,$cy+$hgt-3*$s,8*$s,8*$s); $tb.Dispose()
        $bb = New-Object System.Drawing.SolidBrush (C 40 46 58)
        $g.FillRectangle($bb,$tx-$s/2,$cy+$hgt+4*$s,$s,5*$s); $bb.Dispose()
        $tip = New-Object System.Drawing.SolidBrush (C 255 90 200)
        $g.FillEllipse($tip,$tx-$s,$cy+$hgt+7*$s,2*$s,2*$s); $tip.Dispose()
    }
    $ring = New-Object System.Drawing.SolidBrush (C 125 240 255)
    $g.FillEllipse($ring,$cx-3*$s,$cy+2*$s,6*$s,6*$s); $ring.Dispose()
    $hole = New-Object System.Drawing.SolidBrush (C 20 26 36)
    $g.FillEllipse($hole,$cx-2*$s,$cy+3*$s,4*$s,4*$s); $hole.Dispose()
    $core = New-Object System.Drawing.SolidBrush (C 255 240 200)
    $g.FillEllipse($core,$cx-$s,$cy+4*$s,2*$s,2*$s); $core.Dispose()
    $body.Dispose(); $dark.Dispose()
}
function Save($bmp,$g,$name){
    $g.Dispose()
    $path = Join-Path $PSScriptRoot $name
    $bmp.Save($path,[System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
    Write-Host "wrote $name"
}

# ---- 1. Wide key art 1280x720 ----
$bmp,$g = New-Canvas 1280 720
Stars $g 1280 720 160
Terrain $g 1280 470 720
Boss $g 640 210 5
Sprite $g $DRONE_R 150 270 4; Sprite $g $DRONE_G 1080 300 4; Sprite $g $DRONE_R 250 380 4; Sprite $g $DRONE_G 950 400 4
Sprite $g $SHIP 576 420 8
Sprite $g $DRONE_G 622 362 2
Bullets $g 640 420 640 250 26
Bullets $g 300 340 560 480 12
Bullets $g 980 380 700 470 12
Explosion $g 330 290 55 ; Explosion $g 990 260 45
for($i=0;$i -lt 26;$i++){ GlowDot $g ($rand.Next(80,1200)) ($rand.Next(340,520)) 6 (C 255 210 70) }
Title $g "TYRANT" 640 16 92
Sub $g "C O L O N Y   R I M" 640 125 30 (C 255 179 71)
Save $bmp $g "tyrant-keyart-wide.png"

# ---- 2. Portrait poster 720x1080 ----
$bmp,$g = New-Canvas 720 1080
Stars $g 720 1080 150
Terrain $g 720 720 1080
Title $g "TYRANT" 360 18 84
Sub $g "C O L O N Y   R I M" 360 130 26 (C 255 179 71)
Boss $g 360 250 4
Sprite $g $DRONE_R 90 420 4; Sprite $g $DRONE_G 560 440 4; Sprite $g $DRONE_R 180 550 4; Sprite $g $DRONE_G 470 570 4
Sprite $g $SHIP 280 630 10
Bullets $g 360 620 360 310 30
Explosion $g 160 390 60; Explosion $g 600 510 50
for($i=0;$i -lt 30;$i++){ GlowDot $g ($rand.Next(60,660)) ($rand.Next(350,700)) 7 (C 255 210 70) }
Sub $g "N A T I V E   W I N D O W S" 360 990 22 (C 160 200 215)
Save $bmp $g "tyrant-poster-portrait.png"

# ---- 3. Combat square 900x900 (no text) ----
$bmp,$g = New-Canvas 900 900
Stars $g 900 900 120
Terrain $g 900 560 900
Boss $g 450 40 4
for($i=0;$i -lt 5;$i++){ Sprite $g $DRONE_R (140+$i*20) (180+$i*55) 4 }
for($i=0;$i -lt 5;$i++){ Sprite $g $DRONE_G (700-$i*18) (200+$i*55) 4 }
Sprite $g $DRONE_R 380 240 5; Sprite $g $DRONE_G 470 300 5
Sprite $g $SHIP 378 640 9
Sprite $g $DRONE_G 330 590 2
Bullets $g 450 630 450 120 34
Bullets $g 200 250 400 620 14
Bullets $g 720 280 520 620 14
Explosion $g 250 360 55; Explosion $g 660 420 60; Explosion $g 450 200 40
for($i=0;$i -lt 34;$i++){ GlowDot $g ($rand.Next(60,840)) ($rand.Next(250,640)) 7 (C 200 90 255) }
Save $bmp $g "tyrant-combat-square.png"
Write-Host "done"
