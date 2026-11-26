# Mayank Sahu Portfolio — Start Script
# Run this from the project root to start both servers

Write-Host "Starting Mayank Sahu Portfolio..." -ForegroundColor Cyan

# Start backend
$backendJob = Start-Job -ScriptBlock {
    Set-Location "c:\Users\MAYAN\Desktop\MAYANK SAHU PORTFOLIO\server"
    $env:DATABASE_URL="postgresql://postgres:postgres123@127.0.0.1:5432/mayank_portfolio"
    $env:SESSION_SECRET="mayank-portfolio-super-secret-session-key-2024"
    $env:PORT="4000"
    $env:NODE_ENV="development"
    $env:CORS_ORIGIN="http://localhost:5173"
    node src/index.js
}

Start-Sleep -Seconds 2
Write-Host "✅ Backend API started on http://localhost:4000" -ForegroundColor Green

# Start frontend
Write-Host "Starting Vite dev server..." -ForegroundColor Cyan
Set-Location "c:\Users\MAYAN\Desktop\MAYANK SAHU PORTFOLIO"
npm run dev -- --host 127.0.0.1 --port 5173
