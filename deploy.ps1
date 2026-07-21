# FORGE 部署到 GitHub Pages 脚本
# 用法：
#   首次推送：  .\deploy.ps1 -First
#   日常更新：  .\deploy.ps1
#
# 首次使用前，请先在 GitHub 创建仓库 forge（不要勾选 README/gitignore）

param([switch]$First)

$repoName = "forge"
$userName = "yun69011299-tech"
$remoteUrl = "git@github.com:$userName/$repoName.git"
$httpsUrl = "https://github.com/$userName/$repoName.git"
$pagesUrl = "https://$userName.github.io/$repoName/"

Write-Host "=== FORGE GitHub Pages 部署 ===" -ForegroundColor Cyan

# 检查是否有变更
$status = git status --porcelain
if($status){
    Write-Host "[1/3] 提交本地变更..." -ForegroundColor Yellow
    git add -A
    $msg = Read-Host "请输入提交信息（回车使用默认）"
    if(-not $msg){ $msg = "update: 更新于 $(Get-Date -Format 'yyyy-MM-dd HH:mm')" }
    git commit -m $msg
} else {
    Write-Host "[1/3] 无本地变更" -ForegroundColor Green
}

# 首次推送需要添加 remote
if($First){
    Write-Host "[2/3] 添加远程仓库..." -ForegroundColor Yellow
    git remote remove origin 2>$null
    git remote add origin $remoteUrl
    Write-Host "  远程仓库：$remoteUrl"
    Write-Host "  （如未配置 SSH，将改用 HTTPS）"
}

Write-Host "[3/3] 推送到 GitHub..." -ForegroundColor Yellow
$pushed = $false
try {
    git push -u origin main 2>&1 | Out-Host
    if($LASTEXITCODE -eq 0){ $pushed = $true }
} catch {}

if(-not $pushed){
    Write-Host "  SSH 推送失败，尝试 HTTPS..." -ForegroundColor Yellow
    git remote set-url origin $httpsUrl
    git push -u origin main 2>&1 | Out-Host
    if($LASTEXITCODE -ne 0){
        Write-Host "  推送失败！请检查：" -ForegroundColor Red
        Write-Host "  1. 是否已在 GitHub 创建仓库 $repoName"
        Write-Host "  2. 是否已登录 GitHub（HTTPS 需要输入用户名和 Personal Access Token）"
        Write-Host "  3. 网络连接是否正常"
        exit 1
    }
}

Write-Host ""
Write-Host "=== 推送成功 ===" -ForegroundColor Green
Write-Host ""
Write-Host "下一步：启用 GitHub Pages" -ForegroundColor Cyan
Write-Host "  1. 打开 https://github.com/$userName/$repoName/settings/pages"
Write-Host "  2. Source 选择 'Deploy from a branch'"
Write-Host "  3. Branch 选 'main' / '(root)'"
Write-Host "  4. 点击 Save"
Write-Host "  5. 等待 1-2 分钟，访问："
Write-Host "     $pagesUrl" -ForegroundColor White
Write-Host ""
Write-Host "首次部署后，以后每次更新只需运行： .\deploy.ps1" -ForegroundColor Green
