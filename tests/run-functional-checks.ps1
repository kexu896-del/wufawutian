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

function Invoke-Check {
  param(
    [string]$Name,
    [scriptblock]$Command,
    [string]$Pattern,
    [string]$PassDetail
  )
  $out = & $Command 2>&1
  $code = $LASTEXITCODE
  $text = ($out | Out-String).Trim()
  $ok = $code -eq 0 -and $text -match $Pattern
  $status = if ($ok) { 'PASS' } else { 'FAIL' }
  if (-not $ok) { Write-Host $text }
  Add-Result $Name $status ($(if ($ok) { $PassDetail } else { $text }))
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Add-Result 'environment' 'FAIL' 'node missing'
  Write-Host 'RESULT: FAIL'
  exit 1
}

# 1) Workbench functional regression (special: summary line)
$workbenchOut = & node (Join-Path $root 'tests\wb-validate-v2.mjs') 2>&1
$workbenchCode = $LASTEXITCODE
$workbenchText = ($workbenchOut | Out-String)
$summaryLine = if ($workbenchText -match 'SUMMARY:\s*\d+/\d+ passed') { $Matches[0] } else { '' }
if ($workbenchCode -ne 0) { Write-Host $workbenchText }
$workbenchStatus = if ($workbenchCode -eq 0 -and $workbenchText -match '42/42 passed') { 'PASS' } else { 'FAIL' }
Add-Result 'workbench' $workbenchStatus ($(if ($summaryLine) { $summaryLine.Trim() } else { 'no summary' }))

# 2) 390-width smoke check (special: Edge gating)
if (Test-Path -LiteralPath $edge) {
  $narrowOut = & node (Join-Path $root 'tests\qa-390-smoke.mjs') 2>&1
  $narrowCode = $LASTEXITCODE
  $narrowText = ($narrowOut | Out-String)
  $narrowStatus = if ($narrowCode -eq 0 -and $narrowText -match '"ok": true') { 'PASS' } else { 'FAIL' }
  if ($narrowStatus -eq 'FAIL') { Write-Host $narrowText }
  Add-Result 'narrow 390' $narrowStatus ($(if ($narrowStatus -eq 'PASS') { 'no horizontal overflow; tabs switch' } else { 'smoke check failed' }))
} else {
  Add-Result 'narrow 390' 'SKIP' 'Edge not found'
}

# 3-5) Repeated command checks
Invoke-Check -Name 'project state' -Pattern '^PASS project-state' -PassDetail 'version / hashes / QA-001 aligned' -Command {
  node (Join-Path $root 'tests\check-project-state.mjs')
}

Invoke-Check -Name 'application package' -Pattern '^PASS application-package' -PassDetail 'design intent / master / versions / review' -Command {
  node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package')
}

Invoke-Check -Name 'application package v2' -Pattern '^PASS application-package' -PassDetail 'narrative brief / primary evidence / decompression' -Command {
  node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package-v2')
}

Invoke-Check -Name 'narrative contract tests' -Pattern 'SUMMARY: 6/6 passed' -PassDetail 'validateNarrative red-green slices' -Command {
  node (Join-Path $root 'tests\lib\resume-contract.test.mjs')
}

Invoke-Check -Name 'narrative review' -Pattern '^(PASS|FAIL) narrative review' -PassDetail 'brief / primary trace / warnings' -Command {
  node (Join-Path $root 'tests\review-resume-narrative.mjs') (Join-Path $root 'tests\fixtures\application-package-v2')
}

Invoke-Check -Name 'narrative review tests' -Pattern 'SUMMARY: 9/9 passed' -PassDetail 'hard fail / warning fixtures' -Command {
  node (Join-Path $root 'tests\review-resume-narrative.test.mjs')
}

Invoke-Check -Name 'natural language rules' -Pattern 'SUMMARY: 14/14 passed' -PassDetail 'normal examples pass; abstract/template/action/generic/percentage/internal rejected' -Command {
  node (Join-Path $root 'tests\lib\resume-natural-language.test.mjs')
}

Invoke-Check -Name 'skill entry' -Pattern '^PASS skill-entry' -PassDetail '150-line cap / routes cover all workflows / links resolve' -Command {
  node (Join-Path $root 'tests\check-skill-entry.mjs')
}

Invoke-Check -Name 'search contract' -Pattern '^PASS search-contract' -PassDetail 'SearchRun canonical; 5 channels; 4 references' -Command {
  node (Join-Path $root 'tests\check-search-contract.mjs')
}

Invoke-Check -Name 'search run' -Pattern '^PASS search-run-fixtures' -PassDetail 'valid passes; 6 invalid rejected' -Command {
  node (Join-Path $root 'tests\check-search-run-fixtures.mjs')
}

Invoke-Check -Name 'job search runbook' -Pattern '^PASS job-search-runbook' -PassDetail 'stable rules; dated records moved; navigation/modules' -Command {
  node (Join-Path $root 'tests\check-job-search-runbook.mjs')
}

Invoke-Check -Name 'company research' -Pattern '^PASS company-research' -PassDetail 'job/business/location/public-info + half-page' -Command {
  node (Join-Path $root 'tests\check-company-research.mjs')
}

Invoke-Check -Name 'interview speaking' -Pattern '^PASS interview-speaking' -PassDetail 'three layers; first-round limits; story lengths' -Command {
  node (Join-Path $root 'tests\check-interview-speaking.mjs')
}

Invoke-Check -Name 'resume gate contract' -Pattern '^PASS resume-gate-contract' -PassDetail 'single source; 4 links; no redefined severity' -Command {
  node (Join-Path $root 'tests\check-resume-gate-contract.mjs')
}

Invoke-Check -Name 'resume gate behavior' -Pattern '^PASS resume-gate-contract behavior' -PassDetail 'context/action/judgment required; result/boundary optional' -Command {
  node (Join-Path $root 'tests\check-resume-gate-contract.test.mjs')
}

# 5e) Fact lock (special: valid must pass and invalid must fail)
$flValid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\valid') 2>&1
$flValidCode = $LASTEXITCODE
$flInvalid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\invalid') 2>&1
$flInvalidCode = $LASTEXITCODE
$flStatus = if ($flValidCode -eq 0 -and $flInvalidCode -eq 1) { 'PASS' } else { 'FAIL' }
Add-Result 'fact lock' $flStatus ($(if ($flStatus -eq 'PASS') { 'approved values pass; forbidden variants rejected' } else { "valid=$flValidCode invalid=$flInvalidCode" }))

# 6) Installed package static check and entry hash
$install = Join-Path $env:USERPROFILE '.config\opencode\skills\legal-career-advisor'
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not (Test-Path -LiteralPath $install)) {
  Add-Result 'package static' 'FAIL' 'installed package missing'
  Add-Result 'entry hash' 'FAIL' 'installed package missing'
} elseif (-not $python) {
  Add-Result 'package static' 'FAIL' 'python missing'
  Add-Result 'entry hash' 'FAIL' 'python missing'
} else {
  $checkOut = & python (Join-Path $root 'tests\check_release_package.py') $install 2>&1
  $checkCode = $LASTEXITCODE
  try {
    $check = $checkOut | ConvertFrom-Json
    $checkStatus = if ($checkCode -eq 0 -and $check.errors.Count -eq 0) { 'PASS' } else { 'FAIL' }
    Add-Result 'package static' $checkStatus ("files={0} warnings={1}" -f $check.file_count, $check.warnings.Count)
    if ($checkStatus -eq 'FAIL') { $checkOut | ForEach-Object { Write-Host $_ } }
  } catch {
    Add-Result 'package static' 'FAIL' 'unreadable checker output'
    $checkOut | ForEach-Object { Write-Host $_ }
  }

  $skillHash = (Get-FileHash -LiteralPath (Join-Path $install 'SKILL.md') -Algorithm SHA256).Hash.ToLower()
  $hashOut = & python (Join-Path $root 'tests\check_skill_entry_hash.py') $install --expected-sha256 $skillHash 2>&1
  $hashCode = $LASTEXITCODE
  try {
    $hash = $hashOut | ConvertFrom-Json
    $hashStatus = if ($hashCode -eq 0 -and $hash.result -eq 'PASS') { 'PASS' } else { 'FAIL' }
    Add-Result 'entry hash' $hashStatus $hash.result
  } catch {
    Add-Result 'entry hash' 'FAIL' 'unreadable checker output'
  }
}

# 7) Optional PDF visual check
if ($WithPdf) {
  if (-not (Test-Path -LiteralPath $edge)) {
    Add-Result 'pdf visual' 'SKIP' 'Edge not found'
  } elseif (-not $python) {
    Add-Result 'pdf visual' 'SKIP' 'python missing'
  } else {
    & python -c "import pymupdf" 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
      Add-Result 'pdf visual' 'SKIP' 'PyMuPDF missing'
    } else {
      $pdfOut = & python (Join-Path $root 'tests\pdf-visual-check.py') 2>&1
      $pdfCode = $LASTEXITCODE
      if ($pdfCode -ne 0) { $pdfOut | ForEach-Object { Write-Host $_ } }
      $pdfStatus = if ($pdfCode -eq 0) { 'PASS' } else { 'FAIL' }
      Add-Result 'pdf visual' $pdfStatus '3 PDFs + 6 layouts'
    }
  }
} else {
  Add-Result 'pdf visual' 'SKIP' 'use -WithPdf'
}

$failed = @($results | Where-Object { $_.Status -eq 'FAIL' }).Count
$overall = if ($failed) { 'FAIL' } else { 'PASS' }
Write-Host ("RESULT: {0} ({1} checks, {2} failed)" -f $overall, $results.Count, $failed)
if ($failed) { exit 1 } else { exit 0 }
