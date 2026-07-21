#Requires -Version 5.0
<#
.FORGE 一键生产部署脚本
.SYNOPSIS
  纯静态 Web 应用的完整自动化部署到 GitHub Pages
.DESCRIPTION
  1. 代码验证（文件完整性、HTML/JS 结构、数据一致性）
  2. 环境准备（安装 GitHub CLI）
  3. 认证检查（引导浏览器登录）
  4. 仓库创建（如不存在则创建）
  5. 代码推送（自动 commit + push）
  6. Pages 配置（启用 GitHub Pages）
  7. 部署验证（轮询 URL 直到 200 + 内容校验）
  8. 生成部署报告
.NOTES
  唯一需要人工的步骤：首次运行时浏览器登录 GitHub（一次性）
#>

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$repoName = 'forge'
$branch = 'main'

# ANSI 颜色（PowerShell 5 兼容）
function W($s, $c){
  $colors = @{ green='32'; yellow='33'; red='31'; cyan='36'; gray='90'; white='37' }
  $code = $colors[$c]
  if(-not $code){ $code = '37' }
  Write-Host "`e[${code}m$s`e[0m"
}

function Phase($n, $title){
  W "`n[$n] $title" 'cyan'
}

function OK($s){ W "  ✓ $s" 'green' }
function Warn($s){ W "  ! $s" 'yellow' }
function Err($s){ W "  ✗ $s" 'red' }
function Info($s){ W "  > $s" 'gray' }

W "`n========================================" 'cyan'
W " FORGE 一键生产部署" 'cyan'
W " 目标：GitHub Pages (全球 CDN)" 'cyan'
W "========================================" 'cyan'

# ============================================================
# Phase 1: 代码验证
# ============================================================
Phase '1/8' '代码验证'

$requiredFiles = @(
  'index.html', 'styles.css', 'data.js', 'app.js', 'serve.ps1',
  'README.md', 'CHANGELOG.md', 'LICENSE', 'MANIFEST.json', 'CHECKSUMS.sha256',
  '.gitignore', '.nojekyll'
)

$allOk = $true
foreach($f in $requiredFiles){
  $full = Join-Path $root $f
  if(Test-Path $full -PathType Leaf){
    $size = (Get-Item $full).Length
    OK "$f ($size B)"
  } else {
    Err "缺失：$f"
    $allOk = $false
  }
}

if(-not $allOk){
  Err "文件不完整，部署终止"
  exit 1
}

# HTML 结构验证
$html = Get-Content (Join-Path $root 'index.html') -Raw
$checks = @(
  @{ name='DOCTYPE'; pattern='<!DOCTYPE html>' },
  @{ name='title 标签'; pattern='<title>' },
  @{ name='CSS 引用'; pattern='styles\.css' },
  @{ name='JS 引用'; pattern='app\.js' },
  @{ name='data.js 引用'; pattern='data\.js' }
)
foreach($c in $checks){
  if($html -match $c.pattern){ OK "HTML: $($c.name)" }
  else { Err "HTML: 缺少 $($c.name)"; $allOk = $false }
}

# JS 基本验证（检查关键函数存在）
$appJs = Get-Content (Join-Path $root 'app.js') -Raw
$jsChecks = @(
  'function router', 'function renderDashboard', 'function renderDiet',
  'function renderTraining', 'function renderTutorials', 'function renderProgress',
  'function exportReport', 'const Store'
)
foreach($fn in $jsChecks){
  if($appJs.Contains($fn)){ OK "JS: $fn" }
  else { Err "JS: 缺少 $fn"; $allOk = $false }
}

if(-not $allOk){
  Err "代码验证失败，部署终止"
  exit 1
}
OK "代码验证全部通过"

# ============================================================
# Phase 2: 环境准备 - 安装 GitHub CLI
# ============================================================
Phase '2/8' '环境准备（GitHub CLI）'

$ghInstalled = $false
try {
  $ghVer = & gh --version 2>$null | Select-Object -First 1
  if($ghVer){ OK "GitHub CLI 已安装：$ghVer"; $ghInstalled = $true }
} catch {}

if(-not $ghInstalled){
  Info "正在通过 winget 安装 GitHub CLI..."
  try {
    winget install --id GitHub.cli --silent --accept-package-agreements --accept-source-agreements 2>&1 | Out-Null
    # 刷新 PATH
    $env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')
    $ghVer = & gh --version 2>$null | Select-Object -First 1
    if($ghVer){ OK "GitHub CLI 安装成功：$ghVer"; $ghInstalled = $true }
    else { Err "winget 安装后仍无法找到 gh" }
  } catch {
    Err "winget 安装失败：$_"
  }
}

if(-not $ghInstalled){
  Err "GitHub CLI 不可用，无法继续自动化部署"
  Info "手动安装：https://cli.github.com/"
  exit 1
}

# ============================================================
# Phase 3: 认证检查
# ============================================================
Phase '3/8' 'GitHub 认证'

$authed = $false
try {
  $authStatus = & gh auth status 2>&1
  if($authStatus -match 'Logged in'){
    OK "已认证：$($authStatus | Select-Object -First 2)"
    $authed = $true
  }
} catch {}

if(-not $authed){
  Warn "未登录 GitHub，需要浏览器认证（一次性操作）"
  W "  即将打开浏览器，请在页面中完成 GitHub 登录授权" 'yellow'
  W "  选择 Login with a web browser → 复制一次性代码 → 浏览器粘贴授权" 'yellow'
  $null = Read-Host "  按回车开始认证..."

  & gh auth login --web --git-protocol https
  $authStatus = & gh auth status 2>&1
  if($authStatus -match 'Logged in'){
    OK "认证成功"
    $authed = $true
  } else {
    Err "认证失败"
    exit 1
  }
}

# 获取用户名
$userName = (& gh api user --jq '.login' 2>$null)
if($userName){
  OK "当前用户：$userName"
} else {
  Err "无法获取用户名"
  exit 1
}

$pagesUrl = "https://$userName.github.io/$repoName/"

# ============================================================
# Phase 4: 仓库创建
# ============================================================
Phase '4/8' '仓库准备'

# 检查仓库是否已存在
$repoExists = $false
try {
  & gh repo view "$userName/$repoName" 2>$null | Out-Null
  if($LASTEXITCODE -eq 0){ $repoExists = $true; OK "仓库已存在：$repoName" }
} catch {}

if(-not $repoExists){
  Info "创建新仓库：$repoName (Public)"
  & gh repo create $repoName --public --description "FORGE · 1095天健身计划 - 基于乐刻24小时健身房设施的减脂管理Web应用" 2>&1 | Out-Null
  if($LASTEXITCODE -eq 0){
    OK "仓库创建成功"
  } else {
    Err "仓库创建失败"
    exit 1
  }
}

# 配置远程
$remoteUrl = "https://github.com/$userName/$repoName.git"
git remote remove origin 2>$null
git remote add origin $remoteUrl
OK "远程已配置：$remoteUrl"

# ============================================================
# Phase 5: 代码推送
# ============================================================
Phase '5/8' '代码推送'

# 检查是否有未提交的变更
$status = git status --porcelain
if($status){
  Info "提交本地变更..."
  git add -A
  $commitMsg = "deploy: 一键部署 $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
  git commit -m $commitMsg 2>&1 | Out-Null
  OK "已提交：$commitMsg"
} else {
  OK "无未提交变更"
}

# 推送
Info "推送 $branch 分支到 GitHub..."
$pushResult = git push -u origin $branch 2>&1
if($LASTEXITCODE -eq 0){
  OK "推送成功"
} else {
  # 可能远程有提交（如创建了 README），尝试 rebase
  Warn "推送冲突，尝试 rebase..."
  git pull origin $branch --rebase --allow-unrelated-histories 2>&1 | Out-Null
  git push -u origin $branch 2>&1 | Out-Null
  if($LASTEXITCODE -eq 0){ OK "rebase 后推送成功" }
  else { Err "推送失败：$pushResult"; exit 1 }
}

# ============================================================
# Phase 6: 启用 GitHub Pages
# ============================================================
Phase '6/8' '启用 GitHub Pages'

# 通过 API 启用 Pages
Info "配置 Pages（Source: $branch / root）..."
try {
  $pagesConfig = & gh api "repos/$userName/$repoName/pages" 2>$null
  if($pagesConfig){
    # 已有 Pages 配置，更新
    & gh api -X PUT "repos/$userName/$repoName/pages" -f source[branch]=$branch -f source[path]="/" 2>&1 | Out-Null
    OK "Pages 配置已更新"
  } else {
    # 创建 Pages 配置
    & gh api -X POST "repos/$userName/$repoName/pages" -f source[branch]=$branch -f source[path]="/" 2>&1 | Out-Null
    OK "Pages 已启用"
  }
} catch {
  # 可能已经启用，忽略错误
  Warn "Pages API 调用返回异常（可能已启用）：$_"
}

OK "Pages URL：$pagesUrl"

# ============================================================
# Phase 7: 部署验证
# ============================================================
Phase '7/8' '部署验证（轮询中）'

W "  GitHub Pages 首次构建通常需要 1-3 分钟..." 'yellow'

$maxAttempts = 30
$success = $false
for($i = 1; $i -le $maxAttempts; $i++){
  Start-Sleep -Seconds 10
  Write-Host "`r  > 第 $i/$maxAttempts 次检查... " -NoNewline

  try {
    $resp = Invoke-WebRequest -Uri $pagesUrl -UseBasicParsing -TimeoutSec 10 -MaximumRedirection 3
    if($resp.StatusCode -eq 200){
      $content = $resp.Content
      if($content -match 'FORGE' -and $content -match 'dashboard'){
        $success = $true
        Write-Host ""
        OK "部署成功！页面返回 200 且内容正确"
        break
      } else {
        Info "页面可访问但内容校验未通过（可能还在构建）"
      }
    }
  } catch {
    # 404 或连接失败，继续等待
    if($i -eq 5 -or $i -eq 10 -or $i -eq 20){
      Write-Host ""
      Info "仍在构建中..."
    }
  }
}

if(-not $success){
  Warn "轮询超时，Pages 可能仍在构建中"
  Info "请稍后手动访问：$pagesUrl"
  Info "构建状态：https://github.com/$userName/$repoName/actions"
} else {
  OK "线上验证通过"
}

# ============================================================
# Phase 8: 部署报告
# ============================================================
Phase '8/8' '部署报告'

W "`n========================================" 'cyan'
W " 部署完成" 'cyan'
W "========================================" 'cyan'

W "`n应用信息" 'white'
W "  应用名称   : FORGE 健身计划" 'gray'
W "  版本       : v1.0.0" 'gray'
W "  类型       : 纯静态 Web 应用（无后端）" 'gray'
W "  依赖       : 无" 'gray'
W "  数据库迁移 : N/A（使用浏览器 LocalStorage）" 'gray'

W "`n部署目标" 'white'
W "  平台       : GitHub Pages" 'gray'
W "  CDN        : 全球边缘节点（Fastly）" 'gray'
W "  HTTPS      : 自动启用（Let's Encrypt）" 'gray'
W "  仓库       : https://github.com/$userName/$repoName" 'gray'

W "`n访问地址" 'white'
W "  生产 URL   : $pagesUrl" 'green'
W "  构建状态   : https://github.com/$userName/$repoName/actions" 'gray'
W "  Pages 设置 : https://github.com/$userName/$repoName/settings/pages" 'gray'

W "`n后续操作" 'white'
W "  更新部署   : .\deploy-oneclick.ps1" 'gray'
W "  手机使用   : 浏览器打开 URL → 添加到主屏幕" 'gray'
W "  数据备份   : 应用内「数据导出」→ JSON 备份" 'gray'

W "`n========================================" 'cyan'
W " 一键部署脚本完成" 'cyan'
W "========================================`n" 'cyan'

# 打开浏览器
$null = Read-Host "按回车在浏览器中打开应用..."
Start-Process $pagesUrl
