# ============================================================
# setup-firewall.ps1
# Run once as Administrator to open all Expo/Metro ports.
# Usage:  Right-click → Run with PowerShell (as Admin)
#         or: powershell -ExecutionPolicy Bypass -File scripts\setup-firewall.ps1
# ============================================================

$rules = @(
    @{ Name = "Expo Metro Bundler";      Port = "8081" },
    @{ Name = "Expo Dev Server";         Port = "19000" },
    @{ Name = "Expo Dev Tools";          Port = "19001" },
    @{ Name = "Expo Dev Server (alt)";   Port = "19006" },
    @{ Name = "React Native Debugger";   Port = "8097" }
)

foreach ($rule in $rules) {
    $existing = netsh advfirewall firewall show rule name=$($rule.Name) 2>$null
    if ($existing -match "Rule Name") {
        Write-Host "[OK]  Rule '$($rule.Name)' already exists" -ForegroundColor Green
    } else {
        netsh advfirewall firewall add rule `
            name="$($rule.Name)" `
            dir=in `
            action=allow `
            protocol=TCP `
            localport=$($rule.Port)
        Write-Host "[ADD] Rule '$($rule.Name)' created (port $($rule.Port))" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "All Expo firewall rules are configured." -ForegroundColor Cyan
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
