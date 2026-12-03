$ErrorActionPreference = 'Stop'
$CoreRoot = Split-Path $PSScriptRoot -Parent
$ModulesRoot = Split-Path $CoreRoot -Parent
$FixtureRoot = Join-Path $CoreRoot ('tmp/release-exclusions-' + [guid]::NewGuid().ToString('N'))
$Modules = @('core','character-export','craftworks','downtime','encounters','journeys','marketplace','game-master')
foreach ($Name in $Modules) {
    $ReleaseScript = Join-Path $ModulesRoot "morelord-$Name/release.ps1"
    $ParseErrors = $null
    $Ast = [System.Management.Automation.Language.Parser]::ParseFile($ReleaseScript, [ref]$null, [ref]$ParseErrors)
    if ($ParseErrors) { throw "Release syntax failed for $Name" }
    # Load function definitions only. Never execute a release script.
    $Ast.FindAll({ param($Node) $Node -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false) |
        ForEach-Object { Invoke-Expression $_.Extent.Text }
    $ProjectRoot = Join-Path $FixtureRoot "$Name/source"
    $Stage = Join-Path $FixtureRoot "$Name/stage"
    New-Item -ItemType Directory -Path "$ProjectRoot/docs/raw-screenshots", "$ProjectRoot/docs/assets" -Force | Out-Null
    '{"id":"fixture","title":"Fixture","version":"1.0.0","compatibility":{"minimum":"14","verified":"14.371"},"download":"https://example.com/fixture.zip","manifest":"https://example.com/module.json"}' | Set-Content "$ProjectRoot/module.json"
    'raw evidence' | Set-Content "$ProjectRoot/docs/raw-screenshots/raw.png"
    'manual image' | Set-Content "$ProjectRoot/docs/assets/guide.png"
    Copy-ReleaseContent -Destination $Stage -RequiredPaths @('module.json','docs') -OptionalPaths @() -ExcludedPaths @('docs/raw-screenshots')
    if (Test-Path "$Stage/docs/raw-screenshots") { throw "$Name packaged raw screenshots" }
    if (!(Test-Path "$Stage/docs/assets/guide.png") -or !(Test-Path "$ProjectRoot/docs/raw-screenshots/raw.png")) {
        throw "$Name removed a guide image or source evidence"
    }
    $NoExclusions = Join-Path $FixtureRoot "$Name/no-exclusions"
    Copy-ReleaseContent -Destination $NoExclusions -RequiredPaths @('module.json','docs') -OptionalPaths @() -ExcludedPaths $null
    if (!(Test-Path "$NoExclusions/docs/raw-screenshots/raw.png")) { throw "$Name lost files with null exclusions" }
    $DefaultExclusions = Join-Path $FixtureRoot "$Name/default-exclusions"
    Copy-ReleaseContent -Destination $DefaultExclusions -RequiredPaths @('module.json','docs') -OptionalPaths @()
    if (!(Test-Path "$DefaultExclusions/docs/raw-screenshots/raw.png")) { throw "$Name lost files with omitted exclusions" }
    $Rejected = $false
    try { Copy-ReleaseContent -Destination $Stage -RequiredPaths @('module.json') -OptionalPaths @() -ExcludedPaths @('../outside') }
    catch { $Rejected = $_.Exception.Message -match 'escapes staging' }
    if (!$Rejected) { throw "$Name accepted an exclusion outside staging" }
    $Zip = Join-Path $FixtureRoot "$Name.zip"
    Build-Archive -SourceDirectory $Stage -DestinationArchive $Zip
    Assert-Archive -Path $Zip -ExpectedVersion '1.0.0' -ExpectedDownloadUrl 'https://example.com/fixture.zip' -ExpectedModuleId 'fixture' -RequiredPaths @('module.json','docs') -ExcludedPaths @('docs/raw-screenshots')
    Write-Output "PASS: $Name excludes raw captures, keeps source/guide images, and rejects outside paths"
}
