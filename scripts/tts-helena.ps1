param(
  [Parameter(Mandatory = $true)]
  [string]$Text,
  [Parameter(Mandatory = $true)]
  [string]$OutputDir,
  [string]$VoiceName = "Microsoft Helena Desktop",
  [int]$Rate = 0,
  [int]$Volume = 100
)

# Synthesizes one WAV per line with the local SAPI 5 voice Microsoft Helena Desktop.
# No network, no third-party audio. Text arrives as UTF-16 process arguments from Node.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Speech

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice = $synth.GetInstalledVoices() | Where-Object {
  $_.Enabled -and $_.VoiceInfo.Name -eq $VoiceName
} | Select-Object -First 1
if ($null -eq $voice) {
  throw "SAPI voice not found or disabled: $VoiceName"
}
$synth.SelectVoice($VoiceName)
$synth.Rate = $Rate
$synth.Volume = $Volume

if (-not (Test-Path $OutputDir)) {
  New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(
  22050,
  [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
  [System.Speech.AudioFormat.AudioChannel]::Mono
)

$lines = $Text -split '\|\|\|'
$manifest = @()
for ($i = 0; $i -lt $lines.Count; $i++) {
  $target = Join-Path $OutputDir ("voz-{0:d2}.wav" -f ($i + 1))
  $synth.SetOutputToWaveFile($target, $format)
  $synth.Speak($lines[$i])
  $synth.SetOutputToNull()
  $manifest += [PSCustomObject]@{
    index = $i + 1
    text  = $lines[$i]
    file  = $target
  }
  Write-Output ("voz-{0:d2}.wav" -f ($i + 1))
}

$manifestPath = Join-Path $OutputDir "voz-manifest.json"
$manifest | ConvertTo-Json -Depth 3 | Set-Content -Path $manifestPath -Encoding UTF8
$synth.Dispose()
