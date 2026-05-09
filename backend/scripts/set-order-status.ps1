[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [string]$OrderId,

  [Parameter(Mandatory = $true, Position = 1)]
  [ValidateSet('PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')]
  [string]$Status,

  [string]$ApiBase = 'http://localhost:3001',
  [string]$TokenFile = "$PSScriptRoot\..\.token"
)

# Refresh the token if missing or older than 50 minutes (lifetime is 60 min)
$shouldRefresh = $true
if (Test-Path $TokenFile) {
  $age = (Get-Date) - (Get-Item $TokenFile).LastWriteTime
  if ($age.TotalMinutes -lt 50) { $shouldRefresh = $false }
}

if ($shouldRefresh) {
  Write-Host "Refreshing token..." -ForegroundColor DarkGray
  $envFile = "$PSScriptRoot\..\.env"
  $envText = Get-Content $envFile -Raw
  $supabaseUrl = ($envText | Select-String -Pattern 'SUPABASE_URL="?([^"\r\n]+)' | ForEach-Object { $_.Matches[0].Groups[1].Value })
  $anonKey = ($envText | Select-String -Pattern 'SUPABASE_ANON_KEY="?([^"\r\n]+)' | ForEach-Object { $_.Matches[0].Groups[1].Value })
  $body = @{ email = 'staff@orderking.app'; password = 'OrderKingStaff123!' } | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$supabaseUrl/auth/v1/token?grant_type=password" -Method POST `
    -Headers @{ apikey = $anonKey; 'Content-Type' = 'application/json' } -Body $body -TimeoutSec 15
  $resp.access_token | Out-File -Encoding ascii -NoNewline $TokenFile
}

$token = Get-Content $TokenFile -Raw
$body = @{ status = $Status } | ConvertTo-Json
Write-Host "PATCH $ApiBase/api/orders/$OrderId/status  ->  $Status" -ForegroundColor Cyan
$result = Invoke-RestMethod -Uri "$ApiBase/api/orders/$OrderId/status" -Method PATCH `
  -Headers @{ Authorization = "Bearer $token"; 'Content-Type' = 'application/json' } `
  -Body $body -TimeoutSec 15

[PSCustomObject]@{
  id        = $result.id
  status    = $result.status
  total     = ('${0:N2}' -f ($result.totalCents / 100))
  customer  = $result.customerName
  updatedAt = $result.updatedAt
} | Format-List
