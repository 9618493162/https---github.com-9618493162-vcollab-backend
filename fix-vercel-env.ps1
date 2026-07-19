# PowerShell script to fix Vercel environment variable
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Fix Vercel VITE_API_URL Environment Variable" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "This script will:" -ForegroundColor Yellow
Write-Host "1. Remove the existing VITE_API_URL variable" -ForegroundColor Yellow
Write-Host "2. Add it back with the correct value" -ForegroundColor Yellow
Write-Host "3. Redeploy with a fresh build`n" -ForegroundColor Yellow

# Step 1: Show current env vars
Write-Host "Step 1: Checking current environment variables..." -ForegroundColor Green
vercel env ls

Write-Host "`nStep 2: Do you want to update VITE_API_URL? (y/n)" -ForegroundColor Green
$response = Read-Host

if ($response -ne 'y') {
    Write-Host "Aborted." -ForegroundColor Red
    exit 0
}

# Step 2: Remove old variable
Write-Host "`nStep 3: Removing old VITE_API_URL..." -ForegroundColor Green
Write-Host "When prompted, type 'y' to confirm removal`n" -ForegroundColor Yellow
vercel env rm VITE_API_URL production

# Step 3: Add new variable
Write-Host "`nStep 4: Adding new VITE_API_URL..." -ForegroundColor Green
Write-Host "When prompted:" -ForegroundColor Yellow
Write-Host "  - Enter value: https://vcollab-backend.vercel.app/api" -ForegroundColor Yellow
Write-Host "  - Make sure it ends with /api`n" -ForegroundColor Yellow
vercel env add VITE_API_URL production

# Step 4: Redeploy
Write-Host "`nStep 5: Redeploying with fresh build..." -ForegroundColor Green
Write-Host "This will take a few minutes...`n" -ForegroundColor Yellow
vercel --prod --force

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Done! Now test your deployment:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "1. Go to: https://vcollab-react.vercel.app/debug-config" -ForegroundColor White
Write-Host "2. Verify VITE_API_URL shows: https://vcollab-backend.vercel.app/api" -ForegroundColor White
Write-Host "3. Click 'Test Backend Connection' button" -ForegroundColor White
Write-Host "4. Try creating a meeting from the dashboard`n" -ForegroundColor White
