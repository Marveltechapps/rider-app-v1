# ============================================================================
# Expo Prebuild Script
# ============================================================================
# This script handles the complete prebuild process for Expo apps
# Usage: .\prebuild.ps1 [options]
# Options:
#   --platform ios|android|all (default: all)
#   --clean (clean before prebuild)
#   --install (install dependencies first)
# ============================================================================

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("ios", "android", "all")]
    [string]$Platform = "all",
    
    [Parameter(Mandatory=$false)]
    [switch]$Clean = $false,
    
    [Parameter(Mandatory=$false)]
    [switch]$Install = $true,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipGit = $false
)

# Set error action preference
$ErrorActionPreference = "Stop"

# Color output functions
function Write-Info {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Red
}

# Banner
Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  Expo Prebuild Script" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Error "Error: package.json not found. Please run this script from the project root directory."
    exit 1
}

# Check if Expo is installed
Write-Info "Checking Expo CLI installation..."
try {
    $expoVersion = npx expo --version 2>&1
    Write-Success "✓ Expo CLI found (version: $expoVersion)"
} catch {
    Write-Error "Error: Expo CLI not found. Please install it first:"
    Write-Info "  npm install -g expo-cli"
    Write-Info "  or"
    Write-Info "  npm install -g @expo/cli"
    exit 1
}

# Check Node.js version
Write-Info "Checking Node.js version..."
$nodeVersion = node --version
Write-Success "✓ Node.js version: $nodeVersion"

# Check npm/yarn
Write-Info "Checking package manager..."
if (Test-Path "yarn.lock") {
    $packageManager = "yarn"
    Write-Success "✓ Using Yarn as package manager"
} elseif (Test-Path "package-lock.json") {
    $packageManager = "npm"
    Write-Success "✓ Using npm as package manager"
} else {
    $packageManager = "npm"
    Write-Warning "⚠ No lock file found, defaulting to npm"
}

# Install dependencies
if ($Install) {
    Write-Info "Installing dependencies..."
    try {
        if ($packageManager -eq "yarn") {
            yarn install
        } else {
            npm install
        }
        Write-Success "✓ Dependencies installed successfully"
    } catch {
        Write-Error "Error installing dependencies"
        exit 1
    }
} else {
    Write-Info 'Skipping dependency installation (Install flag not set)'
}

# Clean previous builds
if ($Clean) {
    Write-Info "Cleaning previous builds..."
    
    # Remove iOS build folders
    if (Test-Path "ios") {
        Write-Info "  Removing ios/ folder..."
        Remove-Item -Recurse -Force "ios" -ErrorAction SilentlyContinue
        Write-Success "  ✓ ios/ folder removed"
    }
    
    # Remove Android build folders
    if (Test-Path "android") {
        Write-Info "  Removing android/ folder..."
        Remove-Item -Recurse -Force "android" -ErrorAction SilentlyContinue
        Write-Success "  ✓ android/ folder removed"
    }
    
    # Remove build artifacts
    if (Test-Path ".expo") {
        Write-Info "  Cleaning .expo/ folder..."
        Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
        Write-Success "  ✓ .expo/ folder cleaned"
    }
    
    Write-Success "✓ Clean completed"
}

# Check git status (warn if uncommitted changes)
if (-not $SkipGit) {
    Write-Info "Checking git status..."
    try {
        $gitStatus = git status --porcelain 2>&1
        if ($gitStatus) {
            Write-Warning "⚠ You have uncommitted changes in your repository"
            Write-Warning "  Prebuild will modify native files. Consider committing first."
            $response = Read-Host "  Continue anyway? (y/N)"
            if ($response -ne "y" -and $response -ne "Y") {
                Write-Info "Prebuild cancelled by user"
                exit 0
            }
        } else {
            Write-Success "✓ Working directory is clean"
        }
    } catch {
        Write-Warning "⚠ Git not found or not a git repository (continuing anyway)"
    }
}

# Run prebuild
Write-Info ""
Write-Info "Starting Expo prebuild..."
Write-Info "Platform: $Platform"
Write-Info ""

try {
    $prebuildArgs = @()
    
    # Add platform flag if not "all"
    if ($Platform -eq "ios") {
        $prebuildArgs += "--platform", "ios"
    } elseif ($Platform -eq "android") {
        $prebuildArgs += "--platform", "android"
    }
    
    # Add clean flag if specified
    if ($Clean) {
        $prebuildArgs += "--clean"
    }
    
    # Run prebuild command
    $prebuildCmd = "npx expo prebuild " + ($prebuildArgs -join ' ')
    Write-Info "Running: $prebuildCmd"
    Write-Host ""
    
    npx expo prebuild @prebuildArgs
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Success "✓ Prebuild completed successfully!"
        Write-Host ""
        
        # Show next steps
        Write-Info "Next steps:"
        Write-Host ""
        
        if ($Platform -eq "all" -or $Platform -eq "ios") {
            Write-Info "For iOS:"
            Write-Host "  cd ios && pod install && cd .."
            Write-Host "  npx expo run:ios"
            Write-Host ""
        }
        
        if ($Platform -eq "all" -or $Platform -eq "android") {
            Write-Info "For Android:"
            Write-Host "  npx expo run:android"
            Write-Host ""
        }
        
        Write-Info "Or continue with Expo Go:"
        Write-Host "  npx expo start"
        Write-Host ""
        
    } else {
        Write-Error "Prebuild failed with exit code: $LASTEXITCODE"
        exit $LASTEXITCODE
    }
    
} catch {
    Write-Error "Error during prebuild: $_"
    Write-Info ""
    Write-Info "Troubleshooting tips:"
    Write-Info "  1. Make sure all dependencies are installed"
    Write-Info "  2. Check your app.json/app.config.js configuration"
    Write-Info "  3. Try running with --clean flag: .\prebuild.ps1 --clean"
    Write-Info "  4. Check Expo documentation: https://docs.expo.dev/workflow/prebuild/"
    exit 1
}

Write-Host ""
Write-Success "========================================"
Write-Success "  Prebuild Script Completed"
Write-Success "========================================"
Write-Host ""

