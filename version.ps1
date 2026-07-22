#Requires -Version 5.0
<#
.SYNOPSIS
  FORGE 版本管理系统
.DESCRIPTION
  支持：版本打包、校验和生成、版本间 diff、历史存档管理
.EXAMPLE
  .\version.ps1 -Pack              # 打包当前版本
  .\version.ps1 -Diff v1.0.0 v1.1.0  # 生成版本间 diff
  .\version.ps1 -List              # 列出所有历史版本
  .\version.ps1 -Current            # 显示当前版本号
#>
param(
  [switch]$Pack,
  [switch]$List,
  [switch]$Current,
  [string]$Diff
)

$root = $PSScriptRoot
$versionFile = Join-Path $root 'VERSION'
$archiveDir = Join-Path $root 'versions'
$changelogFile = Join-Path $root 'CHANGELOG.md'

# 读取当前版本号
function Get-CurrentVersion {
  if(Test-Path $versionFile){ return (Get-Content $versionFile -Raw).Trim() }
  # 从 MANIFEST.json 读取
  $manifest = Get-Content (Join-Path $root 'MANIFEST.json') -Raw | ConvertFrom-Json
  return $manifest.version
}

# 写入版本号
function Set-CurrentVersion($v) {
  Set-Content -Path $versionFile -Value $v -NoNewline
}

# 获取所有源文件（排除 .git, .gitignore, node_modules, dist, versions, *.zip）
function Get-SourceFiles {
  Get-ChildItem -Path $root -Recurse -File |
    Where-Object {
      $rel = $_.FullName.Substring($root.Length + 1)
      $rel -notmatch '^(\.git|\.gitignore|node_modules|dist|versions)' -and
      $rel -notmatch '\.zip$' -and
      $rel -notmatch '\\versions\\' -and
      $rel -notmatch '^deploy-oneclick\.ps1$' -and  # 临时部署脚本不打包
      $rel -notmatch '^package\.ps1$' -and
      $rel -notmatch '^zip\.ps1$' -and
      $rel -notmatch '^verify\.ps1$'
    }
}

# 计算文件 SHA256
function Get-FileSHA256($path) {
  return (Get-FileHash -Path $path -Algorithm SHA256).Hash.ToLower()
}

# === 版本打包 ===
if($Pack) {
  $version = Get-CurrentVersion
  $date = Get-Date -Format 'yyyy-MM-dd'
  Write-Host "正在打包版本 v$version ..." -ForegroundColor Cyan

  # 创建存档目录
  if(-not (Test-Path $archiveDir)) { New-Item -ItemType Directory -Path $archiveDir | Out-Null }

  # 打包文件名
  $zipName = "forge-fitness-plan-v$version.zip"
  $zipPath = Join-Path $archiveDir $zipName

  # 如果已存在则删除
  if(Test-Path $zipPath) { Remove-Item $zipPath -Force }

  # 获取要打包的文件
  $files = Get-SourceFiles
  $fileCount = $files.Count
  $totalSize = ($files | Measure-Object -Property Length -Sum).Sum

  # 创建临时目录结构
  $tempDir = Join-Path $env:TEMP "forge-pack-$version"
  if(Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force }
  New-Item -ItemType Directory -Path $tempDir | Out-Null

  # 复制文件到临时目录（保持相对路径）
  foreach($f in $files) {
    $rel = $f.FullName.Substring($root.Length + 1)
    $dest = Join-Path $tempDir $rel
    $destDir = Split-Path $dest -Parent
    if(-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }
    Copy-Item $f.FullName -Destination $dest
  }

  # 创建 ZIP
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $zipPath, 'Optimal', $false)

  # 清理临时目录
  Remove-Item $tempDir -Recurse -Force

  # 生成校验和文件
  $checksumsFile = Join-Path $archiveDir "checksums-v$version.sha256"
  $checksumLines = @()
  foreach($f in $files) {
    $rel = $f.FullName.Substring($root.Length + 1) -replace '\\','/'
    $hash = Get-FileSHA256 $f.FullName
    $checksumLines += "$hash  $rel"
  }
  # ZIP 自身的校验和
  $zipHash = Get-FileSHA256 $zipPath
  $checksumLines += "$zipHash  $zipName"
  Set-Content -Path $checksumsFile -Value $checksumLines -Encoding UTF8

  # 生成版本信息 JSON
  $versionInfo = @{
    version = $version
    date = $date
    fileCount = $fileCount
    totalSize = $totalSize
    zipName = $zipName
    zipSize = (Get-Item $zipPath).Length
    zipSHA256 = $zipHash
    files = $files | ForEach-Object {
      $rel = $_.FullName.Substring($root.Length + 1) -replace '\\','/'
      @{ path = $rel; size = $_.Length; sha256 = (Get-FileSHA256 $_.FullName) }
    }
  }
  $versionInfoFile = Join-Path $archiveDir "version-info-v$version.json"
  $versionInfo | ConvertTo-Json -Depth 5 | Set-Content -Path $versionInfoFile -Encoding UTF8

  # 生成版本 diff（如果 git 有上一个 tag）
  $prevTag = git describe --tags --abbrev=0 HEAD~1 2>$null
  if($prevTag) {
    $diffFile = Join-Path $archiveDir "diff-$($prevTag -replace '^v','')-to-$version.txt"
    git diff $prevTag HEAD --stat > $diffFile 2>$null
    git diff $prevTag HEAD >> $diffFile 2>$null
    Write-Host "版本 diff 已生成：diff-$($prevTag -replace '^v','')-to-$version.txt" -ForegroundColor Green
  }

  # 输出结果
  Write-Host ""
  Write-Host "=== 打包完成 ===" -ForegroundColor Green
  Write-Host "  版本：v$version"
  Write-Host "  文件数：$fileCount"
  Write-Host "  总大小：$totalSize B ($([math]::Round($totalSize/1024, 1)) KB)"
  Write-Host "  ZIP：$zipPath"
  Write-Host "  ZIP 大小：$((Get-Item $zipPath).Length) B ($([math]::Round((Get-Item $zipPath).Length/1024, 1)) KB)"
  Write-Host "  ZIP SHA256：$zipHash"
  Write-Host "  校验和：$checksumsFile"
  Write-Host "  版本信息：$versionInfoFile"
}

# === 版本列表 ===
if($List) {
  Write-Host "=== 历史版本存档 ===" -ForegroundColor Cyan
  if(Test-Path $archiveDir) {
    $zips = Get-ChildItem $archiveDir -Filter '*.zip' | Sort-Object Name -Descending
    if($zips) {
      foreach($z in $zips) {
        $hash = Get-FileSHA256 $z.FullName
        Write-Host "  $($z.Name)" -ForegroundColor Green
        Write-Host "    大小: $([math]::Round($z.Length/1024, 1)) KB"
        Write-Host "    日期: $($z.LastWriteTime.ToString('yyyy-MM-dd HH:mm'))"
        Write-Host "    SHA256: $($hash.Substring(0,32))..."
      }
    } else {
      Write-Host "  （暂无历史版本）" -ForegroundColor Gray
    }
  } else {
    Write-Host "  （存档目录不存在）" -ForegroundColor Gray
  }

  # 也列出 git tags
  Write-Host ""
  Write-Host "=== Git 版本标签 ===" -ForegroundColor Cyan
  $tags = git tag -l 2>$null
  if($tags) {
    foreach($t in $tags) {
      $info = git log -1 --format='%ci %s' $t 2>$null
      Write-Host "  $t - $info" -ForegroundColor Green
    }
  } else {
    Write-Host "  （暂无标签）" -ForegroundColor Gray
  }
}

# === 当前版本 ===
if($Current) {
  $v = Get-CurrentVersion
  Write-Host "当前版本：v$v" -ForegroundColor Green
}

# === 版本 Diff ===
if($Diff) {
  $parts = $Diff -split ' '
  if($parts.Count -lt 2) {
    Write-Host "用法：.\version.ps1 -Diff 'v1.0.0 v1.1.0'" -ForegroundColor Yellow
    exit 1
  }
  $from = $parts[0]
  $to = $parts[1]
  $fromTag = if($from -match '^v') { $from } else { "v$from" }
  $toTag = if($to -match '^v') { $to } else { "v$to" }

  Write-Host "=== 版本差异：$fromTag → $toTag ===" -ForegroundColor Cyan

  # 文件变更统计
  Write-Host ""
  Write-Host "文件变更统计：" -ForegroundColor Yellow
  git diff $fromTag $toTag --stat 2>$null

  # 具体变更
  Write-Host ""
  Write-Host "代码变更详情：" -ForegroundColor Yellow
  git diff $fromTag $toTag --stat --numstat 2>$null | ForEach-Object {
    $cols = $_ -split "`t"
    if($cols.Count -eq 3) {
      $added = $cols[0]
      $deleted = $cols[1]
      $file = $cols[2]
      $color = if($added -gt 0 -and $deleted -eq 0) { 'Green' }
               elseif($added -eq 0 -and $deleted -gt 0) { 'Red' }
               else { 'Yellow' }
      Write-Host "  +$added -$deleted  $file" -ForegroundColor $color
    }
  }

  # 保存 diff 到文件
  if(-not (Test-Path $archiveDir)) { New-Item -ItemType Directory -Path $archiveDir | Out-Null }
  $diffFile = Join-Path $archiveDir "diff-$($from -replace '^v','')-to-$($to -replace '^v','').txt"
  git diff $fromTag $toTag > $diffFile 2>$null
  git log $fromTag..$toTag --oneline >> $diffFile 2>$null
  Write-Host ""
  Write-Host "Diff 已保存到：$diffFile" -ForegroundColor Green
}
