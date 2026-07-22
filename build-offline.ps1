$ErrorActionPreference='Stop'
$root=Split-Path -Parent $MyInvocation.MyCommand.Path

$css=[IO.File]::ReadAllText("$root\styles.css",[Text.Encoding]::UTF8)
$data=[IO.File]::ReadAllText("$root\data.js",[Text.Encoding]::UTF8)
$app=[IO.File]::ReadAllText("$root\app.js",[Text.Encoding]::UTF8)
$html=[IO.File]::ReadAllText("$root\index.html",[Text.Encoding]::UTF8)

$html=$html.Replace(
  '<link rel="stylesheet" href="styles.css" />',
  "<style>`n/* === inline styles.css === */`n$css`n</style>"
)

$html=$html.Replace(
  '<script src="data.js"></script>',
  "<script>`n/* === inline data.js === */`n$data`n</script>"
).Replace(
  '<script src="app.js"></script>',
  "<script>`n/* === inline app.js === */`n$app`n</script>"
)

$ts=Get-Date -Format 'yyyy-MM-dd HH:mm'
$html=$html.Replace('<!DOCTYPE html>', "<!DOCTYPE html>`n<!-- forge-offline.html single-file offline build $ts -->")

$out="$root\forge-offline.html"
[IO.File]::WriteAllText($out,$html,(New-Object Text.UTF8Encoding($false)))

$size=(Get-Item $out).Length
$kb=[math]::Round($size/1024,1)
Write-Host "OK: forge-offline.html ($size bytes, $kb KB)"
