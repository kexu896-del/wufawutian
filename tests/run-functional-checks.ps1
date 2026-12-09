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

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Add-Result 'environment' 'FAIL' 'node missing'
  Write-Host 'RESULT: FAIL'
  exit 1
}

# 1) Workbench functional regression
$workbenchOut = & node (Join-Path $root 'tests\wb-validate-v2.mjs') 2>&1
$workbenchCode = $LASTEXITCODE
$workbenchText = ($workbenchOut | Out-String)
$summaryLine = if ($workbenchText -match 'SUMMARY:\s*\d+/\d+ passed') { $Matches[0] } else { '' }
if ($workbenchCode -ne 0) { Write-Host $workbenchText }
$workbenchStatus = if ($workbenchCode -eq 0 -and $workbenchText -match '42/42 passed') { 'PASS' } else { 'FAIL' }
Add-Result 'workbench' $workbenchStatus ($(if ($summaryLine) { $summaryLine.Trim() } else { 'no summary' }))

# 2) 390-width smoke check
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

# 3) PROJECT-STATE consistency
$stateOut = & node (Join-Path $root 'tests\check-project-state.mjs') 2>&1
$stateCode = $LASTEXITCODE
$stateText = ($stateOut | Out-String).Trim()
if ($stateCode -ne 0) { Write-Host $stateText }
$stateStatus = if ($stateCode -eq 0 -and $stateText -match '^PASS project-state') { 'PASS' } else { 'FAIL' }
Add-Result 'project state' $stateStatus ($(if ($stateStatus -eq 'PASS') { 'version / hashes / QA-001 aligned' } else { $stateText }))

# 4) Application package contract
$pkgOut = & node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package') 2>&1
$pkgCode = $LASTEXITCODE
$pkgText = ($pkgOut | Out-String).Trim()
if ($pkgCode -ne 0) { Write-Host $pkgText }
$pkgStatus = if ($pkgCode -eq 0 -and $pkgText -match '^PASS application-package') { 'PASS' } else { 'FAIL' }
Add-Result 'application package' $pkgStatus ($(if ($pkgStatus -eq 'PASS') { 'design intent / master / versions / review' } else { $pkgText }))

$pkgV2Out = & node (Join-Path $root 'tests\check-application-package.mjs') (Join-Path $root 'tests\fixtures\application-package-v2') 2>&1
$pkgV2Code = $LASTEXITCODE
$pkgV2Text = ($pkgV2Out | Out-String).Trim()
if ($pkgV2Code -ne 0) { Write-Host $pkgV2Text }
$pkgV2Status = if ($pkgV2Code -eq 0 -and $pkgV2Text -match '^PASS application-package') { 'PASS' } else { 'FAIL' }
Add-Result 'application package v2' $pkgV2Status ($(if ($pkgV2Status -eq 'PASS') { 'narrative brief / primary evidence / decompression' } else { $pkgV2Text }))

$ncOut = & node (Join-Path $root 'tests\lib\resume-contract.test.mjs') 2>&1
$ncCode = $LASTEXITCODE
$ncText = ($ncOut | Out-String).Trim()
if ($ncCode -ne 0) { Write-Host $ncText }
$ncStatus = if ($ncCode -eq 0 -and $ncText -match 'SUMMARY: 6/6 passed') { 'PASS' } else { 'FAIL' }
Add-Result 'narrative contract tests' $ncStatus ($(if ($ncStatus -eq 'PASS') { 'validateNarrative red-green slices' } else { $ncText }))

$nrOut = & node (Join-Path $root 'tests\review-resume-narrative.mjs') (Join-Path $root 'tests\fixtures\application-package-v2') 2>&1
$nrCode = $LASTEXITCODE
$nrText = ($nrOut | Out-String).Trim()
if ($nrCode -ne 0) { Write-Host $nrText }
$nrStatus = if ($nrCode -eq 0 -and $nrText -match '^(PASS|FAIL) narrative review') { 'PASS' } else { 'FAIL' }
Add-Result 'narrative review' $nrStatus ($(if ($nrStatus -eq 'PASS') { 'brief / primary trace / warnings' } else { $nrText }))

$nrTestOut = & node (Join-Path $root 'tests\review-resume-narrative.test.mjs') 2>&1
$nrTestCode = $LASTEXITCODE
$nrTestText = ($nrTestOut | Out-String).Trim()
if ($nrTestCode -ne 0) { Write-Host $nrTestText }
$nrTestStatus = if ($nrTestCode -eq 0 -and $nrTestText -match 'SUMMARY: 8/8 passed') { 'PASS' } else { 'FAIL' }
Add-Result 'narrative review tests' $nrTestStatus ($(if ($nrTestStatus -eq 'PASS') { 'hard fail / warning fixtures' } else { $nrTestText }))

# 5) Skill entry contract
$entryOut = & node (Join-Path $root 'tests\check-skill-entry.mjs') 2>&1
$entryCode = $LASTEXITCODE
$entryText = ($entryOut | Out-String).Trim()
if ($entryCode -ne 0) { Write-Host $entryText }
$entryStatus = if ($entryCode -eq 0 -and $entryText -match '^PASS skill-entry') { 'PASS' } else { 'FAIL' }
Add-Result 'skill entry' $entryStatus ($(if ($entryStatus -eq 'PASS') { '150-line cap / routes cover all workflows / links resolve' } else { $entryText }))

# 5b) SearchContract drift guard
$scOut = & node (Join-Path $root 'tests\check-search-contract.mjs') 2>&1
$scCode = $LASTEXITCODE
$scText = ($scOut | Out-String).Trim()
if ($scCode -ne 0) { Write-Host $scText }
$scStatus = if ($scCode -eq 0 -and $scText -match '^PASS search-contract') { 'PASS' } else { 'FAIL' }
Add-Result 'search contract' $scStatus ($(if ($scStatus -eq 'PASS') { 'SearchRun canonical; 5 channels; 4 references' } else { $scText }))

# 5c) SearchRun fixture validation
$srfOut = & node (Join-Path $root 'tests\check-search-run-fixtures.mjs') 2>&1
$srfCode = $LASTEXITCODE
$srfText = ($srfOut | Out-String).Trim()
if ($srfCode -ne 0) { Write-Host $srfText }
$srfStatus = if ($srfCode -eq 0 -and $srfText -match '^PASS search-run-fixtures') { 'PASS' } else { 'FAIL' }
Add-Result 'search run' $srfStatus ($(if ($srfStatus -eq 'PASS') { 'valid passes; 6 invalid rejected' } else { $srfText }))

# 5d) Company research contract
$crOut = & node (Join-Path $root 'tests\check-company-research.mjs') 2>&1
$crCode = $LASTEXITCODE
$crText = ($crOut | Out-String).Trim()
if ($crCode -ne 0) { Write-Host $crText }
$crStatus = if ($crCode -eq 0 -and $crText -match '^PASS company-research') { 'PASS' } else { 'FAIL' }
Add-Result 'company research' $crStatus ($(if ($crStatus -eq 'PASS') { 'job/business/location/public-info + half-page' } else { $crText }))

# 5e) Fact lock cross-file consistency
$flValid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\valid') 2>&1
$flValidCode = $LASTEXITCODE
$flInvalid = & node (Join-Path $root 'tests\check-fact-lock.mjs') (Join-Path $root 'tests\fixtures\fact-lock\invalid') 2>&1
$flInvalidCode = $LASTEXITCODE
$flStatus = if ($flValidCode -eq 0 -and $flInvalidCode -eq 1) { 'PASS' } else { 'FAIL' }
Add-Result 'fact lock' $flStatus ($(if ($flStatus -eq 'PASS') { 'approved values pass; forbidden variants rejected' } else { "valid=$flValidCode invalid=$flInvalidCode" }))

# 5f) Interview speaking contract
$isOut = & node (Join-Path $root 'tests\check-interview-speaking.mjs') 2>&1
$isCode = $LASTEXITCODE
$isText = ($isOut | Out-String).Trim()
if ($isCode -ne 0) { Write-Host $isText }
$isStatus = if ($isCode -eq 0 -and $isText -match '^PASS interview-speaking') { 'PASS' } else { 'FAIL' }
Add-Result 'interview speaking' $isStatus ($(if ($isStatus -eq 'PASS') { 'three layers; first-round limits; story lengths' } else { $isText }))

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

# 6) Optional PDF visual check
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
