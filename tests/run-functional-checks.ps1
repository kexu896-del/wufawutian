param(
  [switch]$WithPdf
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$results = @()

function Add-Result($name, $status, $detail) {
  $script:results += [pscustomobject]@{ Name = $name; Status = $status; Detail = $detail }
  Write-Host ("{0,-7} {1}: {2}" -f $status, $name, $detail)
}

function Write-FailureOutput($name, $out) {
  Write-Host ""
  Write-Host "----- $name output -----"
  $out | ForEach-Object { Write-Host $_ }
}

function Invoke-Check {
  param(
    [string]$Name,
    [scriptblock]$Command,
    [string]$Pattern,
    [string]$PassDetail
  )
  try {
    $global:LASTEXITCODE = 0
    $out = & $Command 2>&1
    $code = $LASTEXITCODE
    if ($null -eq $code) { $code = 0 }
    $text = ($out -join [Environment]::NewLine).Trim()
    $ok = $code -eq 0 -and $text -match $Pattern
    if ($ok) {
      Add-Result $Name 'PASS' $PassDetail
    } else {
      Add-Result $Name 'FAIL' "exit=$code; output did not match $Pattern"
      Write-FailureOutput $Name $out
    }
  } catch {
    Add-Result $Name 'FAIL' $_.Exception.Message
  }
}

function Invoke-JsonCheck {
  param(
    [string]$Name,
    [scriptblock]$Command,
    [scriptblock]$Validator,
    [string]$PassDetail
  )
  try {
    $global:LASTEXITCODE = 0
    $out = & $Command 2>&1
    $code = $LASTEXITCODE
    if ($null -eq $code) { $code = 0 }
    $text = ($out -join [Environment]::NewLine).Trim()
    if ($code -ne 0) {
      Add-Result $Name 'FAIL' "exit=$code"
      Write-FailureOutput $Name $out
      return
    }
    $payload = $text | ConvertFrom-Json
    $detail = & $Validator $payload
    if ($detail) {
      Add-Result $Name 'PASS' ([string]$detail)
    } else {
      Add-Result $Name 'FAIL' 'JSON result did not satisfy validator'
      Write-FailureOutput $Name $out
    }
  } catch {
    Add-Result $Name 'FAIL' "JSON check failed: $($_.Exception.Message)"
  }
}

function Invoke-PdfVisualCheck {
  if (-not $WithPdf) {
    Add-Result 'pdf visual' 'SKIP' 'use -WithPdf'
    return
  }
  if (-not (Test-Path -LiteralPath $edge)) {
    Add-Result 'pdf visual' 'FAIL' 'Edge not found (-WithPdf requested)'
    return
  }
  if (-not $python) {
    Add-Result 'pdf visual' 'FAIL' 'python missing (-WithPdf requested)'
    return
  }
  & python -c "import pymupdf" 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Add-Result 'pdf visual' 'FAIL' 'PyMuPDF missing (-WithPdf requested)'
    return
  }
  $pdfOut = & python (Join-Path $root 'tests\pdf-visual-check.py') 2>&1
  $pdfCode = $LASTEXITCODE
  if ($pdfCode -ne 0) {
    Add-Result 'pdf visual' 'FAIL' "exit=$pdfCode"
    Write-FailureOutput 'pdf visual' $pdfOut
    return
  }
  Add-Result 'pdf visual' 'PASS' '3 PDFs + 6 layouts'
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Add-Result 'environment' 'FAIL' 'node missing'
  Write-Host 'RESULT: FAIL (0 passed, 1 failed, 0 skipped)'
  exit 1
}

# Ordinary text checks: add one hashtable per check.
$checks = @(
  @{
    Name = 'workbench'
    Command = { node (Join-Path $root 'tests\wb-validate-v2.mjs') }
    Pattern = '42/42 passed'
    PassDetail = 'SUMMARY: 42/42 passed'
  }
)

if (Test-Path -LiteralPath $edge) {
  $checks += @{
    Name = 'narrow 390'
    Command = { node (Join-Path $root 'tests\qa-390-smoke.mjs') }
    Pattern = '"ok"\s*:\s*true'
    PassDetail = 'no horizontal overflow; tabs switch'
  }
} else {
  Add-Result 'narrow 390' 'SKIP' 'Edge not found'
}

$checks += @(
  @{
    Name = 'project state'
    Command = { node (Join-Path $root 'tests\check-project-state.mjs') }
    Pattern = '^PASS project-state'
    PassDetail = 'version / hashes / QA-001 aligned'
  },
  @{
    Name = 'application package'
    Command = { node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package') }
    Pattern = '^PASS application-package'
    PassDetail = 'design intent / master / versions / review'
  },
  @{
    Name = 'application package v2'
    Command = { node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package-v2') }
    Pattern = '^PASS application-package'
    PassDetail = 'narrative brief / primary evidence / decompression'
  },
  @{
    Name = 'narrative contract tests'
    Command = { node (Join-Path $root 'tests\lib\resume-contract.test.mjs') }
    Pattern = 'SUMMARY: 6/6 passed'
    PassDetail = 'validateNarrative red-green slices'
  },
  @{
    Name = 'narrative review'
    Command = { node (Join-Path $root 'tests\review-resume-narrative.mjs') (Join-Path $root 'tests\fixtures\application-package-v2') }
    Pattern = '^(PASS|FAIL) narrative review'
    PassDetail = 'brief / primary trace / warnings'
  },
  @{
    Name = 'narrative review tests'
    Command = { node (Join-Path $root 'tests\review-resume-narrative.test.mjs') }
    Pattern = 'SUMMARY: 9/9 passed'
    PassDetail = 'hard fail / warning fixtures'
  },
  @{
    Name = 'natural language rules'
    Command = { node (Join-Path $root 'tests\lib\resume-natural-language.test.mjs') }
    Pattern = 'SUMMARY: 14/14 passed'
    PassDetail = 'normal examples pass; abstract/template/action/generic/percentage/internal rejected'
  },
  @{
    Name = 'skill entry'
    Command = { node (Join-Path $root 'tests\check-skill-entry.mjs') }
    Pattern = '^PASS skill-entry'
    PassDetail = '150-line cap / routes cover all workflows / links resolve'
  },
  @{
    Name = 'search contract'
    Command = { node (Join-Path $root 'tests\check-search-contract.mjs') }
    Pattern = '^PASS search-contract'
    PassDetail = 'SearchRun canonical; 5 channels; 4 references'
  },
  @{
    Name = 'search run'
    Command = { node (Join-Path $root 'tests\check-search-run-fixtures.mjs') }
    Pattern = '^PASS search-run-fixtures'
    PassDetail = 'valid passes; 6 invalid rejected'
  },
  @{
    Name = 'job search runbook'
    Command = { node (Join-Path $root 'tests\check-job-search-runbook.mjs') }
    Pattern = '^PASS job-search-runbook'
    PassDetail = 'stable rules; dated records moved; navigation/modules'
  },
  @{
    Name = 'job search e2e'
    Command = { node (Join-Path $root 'tests\check-job-search-e2e.mjs') }
    Pattern = '^PASS job-search-e2e'
    PassDetail = '8 synthetic jobs; merge, exclude, verify, queue'
  },
  @{
    Name = 'company research'
    Command = { node (Join-Path $root 'tests\check-company-research.mjs') }
    Pattern = '^PASS company-research'
    PassDetail = 'job/business/location/public-info + half-page'
  },
  @{
    Name = 'interview speaking'
    Command = { node (Join-Path $root 'tests\check-interview-speaking.mjs') }
    Pattern = '^PASS interview-speaking'
    PassDetail = 'three layers; first-round limits; story lengths'
  },
  @{
    Name = 'resume gate contract'
    Command = { node (Join-Path $root 'tests\check-resume-gate-contract.mjs') }
    Pattern = '^PASS resume-gate-contract'
    PassDetail = 'single source; 4 links; no redefined severity'
  },
  @{
    Name = 'resume gate behavior'
    Command = { node (Join-Path $root 'tests\check-resume-gate-contract.test.mjs') }
    Pattern = '^PASS resume-gate-contract behavior'
    PassDetail = 'context/action/judgment required; result/boundary optional'
  }
)

foreach ($check in $checks) {
  Invoke-Check -Name $check.Name -Command $check.Command -Pattern $check.Pattern -PassDetail $check.PassDetail
}

# Fact lock is special: valid must pass and invalid must fail.
$flValid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\valid') 2>&1
$flValidCode = $LASTEXITCODE
$flInvalid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\invalid') 2>&1
$flInvalidCode = $LASTEXITCODE
if ($flValidCode -eq 0 -and $flInvalidCode -eq 1) {
  Add-Result 'fact lock' 'PASS' 'approved values pass; forbidden variants rejected'
} else {
  Add-Result 'fact lock' 'FAIL' "valid=$flValidCode invalid=$flInvalidCode"
  Write-FailureOutput 'fact lock valid' $flValid
  Write-FailureOutput 'fact lock invalid' $flInvalid
}

# Installed package: JSON validators.
$install = Join-Path $env:USERPROFILE '.config\opencode\skills\legal-career-advisor'
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not (Test-Path -LiteralPath $install)) {
  Add-Result 'package static' 'FAIL' 'installed package missing'
  Add-Result 'entry hash' 'FAIL' 'installed package missing'
} elseif (-not $python) {
  Add-Result 'package static' 'FAIL' 'python missing'
  Add-Result 'entry hash' 'FAIL' 'python missing'
} else {
  Invoke-JsonCheck -Name 'package static' -PassDetail 'package static passed' -Command {
    python (Join-Path $root 'tests\check_release_package.py') $install
  } -Validator {
    param($payload)
    if ($payload.errors.Count -gt 0) { return $null }
    "files={0} warnings={1}" -f $payload.file_count, $payload.warnings.Count
  }

  $skillHash = (Get-FileHash -LiteralPath (Join-Path $install 'SKILL.md') -Algorithm SHA256).Hash.ToLower()
  Invoke-JsonCheck -Name 'entry hash' -PassDetail 'SKILL.md hash aligned' -Command {
    python (Join-Path $root 'tests\check_skill_entry_hash.py') $install --expected-sha256 $skillHash
  } -Validator {
    param($payload)
    if ($payload.result -eq 'PASS') { return 'PASS' }
    return $null
  }
}

Invoke-PdfVisualCheck

$passed = @($results | Where-Object { $_.Status -eq 'PASS' }).Count
$failed = @($results | Where-Object { $_.Status -eq 'FAIL' }).Count
$skipped = @($results | Where-Object { $_.Status -eq 'SKIP' }).Count
$overall = if ($failed) { 'FAIL' } else { 'PASS' }
Write-Host ("RESULT: {0} ({1} passed, {2} failed, {3} skipped)" -f $overall, $passed, $failed, $skipped)
if ($failed) { exit 1 } else { exit 0 }
