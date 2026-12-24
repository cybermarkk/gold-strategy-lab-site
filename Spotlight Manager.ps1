# GSL Spotlight Manager: add, remove and reorder the website's Spotlight clips, then publish.
# Double-click the "Spotlight Manager" shortcut on the desktop to open it.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$Site = Split-Path -Parent $MyInvocation.MyCommand.Path
$List = Join-Path $Site 'spotlight.txt'
$clips = New-Object System.Collections.ArrayList

function Get-ClipId([string]$s) {
  $s = $s.Trim()
  foreach ($p in @('shorts/([\w-]{11})', 'youtu\.be/([\w-]{11})', '[?&]v=([\w-]{11})', 'embed/([\w-]{11})', 'live/([\w-]{11})', '^([\w-]{11})$')) {
    if ($s -match $p) { return $Matches[1] }
  }
  return $null
}
function Get-ClipTitle([string]$id) {
  try {
    $r = Invoke-RestMethod -TimeoutSec 10 -Uri ("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + $id)
    if ($r.title) { return [string]$r.title }
  } catch {}
  return $null
}
function Load-Clips {
  $clips.Clear()
  foreach ($ln in [IO.File]::ReadAllLines($List, [Text.Encoding]::UTF8)) {
    $t = $ln.Trim().TrimStart([char]0xFEFF)
    if (-not $t -or $t.StartsWith('#')) { continue }
    $parts = $t.Split('|', 2)
    $id = $parts[0].Trim(); $lab = if ($parts.Count -gt 1) { $parts[1].Trim() } else { $id }
    if ($id) { [void]$clips.Add([pscustomobject]@{ Id = $id; Label = $lab }) }
  }
}
function Save-Clips {
  $out = @('# GSL Spotlight clips, top one plays first. One per line: YouTube ID | label (the label is used only if YouTube can''t be reached)',
           '# Easiest way to change this: double-click "Spotlight Manager" on the desktop.')
  foreach ($c in $clips) { $out += ($c.Id + ' | ' + ($c.Label -replace '\|', '-')) }
  [IO.File]::WriteAllText($List, (($out -join "`n") + "`n"), (New-Object Text.UTF8Encoding($false)))
}
function Show-Clips([int]$sel = -1) {
  $lb.Items.Clear()
  $i = 0
  foreach ($c in $clips) { $i++; [void]$lb.Items.Add(("{0}.  {1}" -f $i, $c.Label)) }
  if ($sel -ge 0 -and $sel -lt $lb.Items.Count) { $lb.SelectedIndex = $sel }
  $status.Text = "$($clips.Count) clips. Changes go live only when you press Publish."
}
function Set-Dirty { $pub.Enabled = $true; $pub.BackColor = [Drawing.Color]::FromArgb(232, 185, 62) }

$gold = [Drawing.Color]::FromArgb(232, 185, 62); $bg = [Drawing.Color]::FromArgb(14, 17, 22); $fg = [Drawing.Color]::FromArgb(233, 228, 212)
$f = New-Object Windows.Forms.Form
$f.Text = 'GSL Spotlight Manager'; $f.Size = New-Object Drawing.Size(620, 560); $f.StartPosition = 'CenterScreen'
$f.BackColor = $bg; $f.ForeColor = $fg; $f.Font = New-Object Drawing.Font('Segoe UI', 10); $f.FormBorderStyle = 'FixedDialog'; $f.MaximizeBox = $false
$ico = Join-Path $Site 'public\favicon.ico'; if (Test-Path $ico) { try { $f.Icon = New-Object Drawing.Icon($ico) } catch {} }

$h = New-Object Windows.Forms.Label; $h.Text = 'GSL SPOTLIGHT CLIPS'; $h.Font = New-Object Drawing.Font('Segoe UI', 13, [Drawing.FontStyle]::Bold); $h.ForeColor = $gold; $h.Location = '18,14'; $h.AutoSize = $true
$sub = New-Object Windows.Forms.Label; $sub.Text = 'Top clip plays first on the website.'; $sub.Location = '20,44'; $sub.AutoSize = $true; $sub.ForeColor = [Drawing.Color]::FromArgb(160, 168, 180)

$lb = New-Object Windows.Forms.ListBox; $lb.Location = '20,72'; $lb.Size = New-Object Drawing.Size(450, 300); $lb.BackColor = [Drawing.Color]::FromArgb(22, 27, 34); $lb.ForeColor = $fg; $lb.BorderStyle = 'FixedSingle'; $lb.IntegralHeight = $false

function New-Btn($text, $y) { $b = New-Object Windows.Forms.Button; $b.Text = $text; $b.Location = New-Object Drawing.Point(482, $y); $b.Size = New-Object Drawing.Size(110, 36); $b.FlatStyle = 'Flat'; $b.FlatAppearance.BorderColor = $gold; $b.BackColor = [Drawing.Color]::FromArgb(28, 33, 41); $b.ForeColor = $fg; $f.Controls.Add($b); $b }
$up = New-Btn 'Move up' 72; $down = New-Btn 'Move down' 114; $rm = New-Btn 'Remove' 172
$rm.FlatAppearance.BorderColor = [Drawing.Color]::FromArgb(239, 68, 68)

$al = New-Object Windows.Forms.Label; $al.Text = 'Add a clip: paste its YouTube Shorts link'; $al.Location = '20,386'; $al.AutoSize = $true
$tb = New-Object Windows.Forms.TextBox; $tb.Location = '20,410'; $tb.Size = New-Object Drawing.Size(450, 28); $tb.BackColor = [Drawing.Color]::FromArgb(22, 27, 34); $tb.ForeColor = $fg; $tb.BorderStyle = 'FixedSingle'
$add = New-Btn 'Add to top' 406; $add.FlatAppearance.BorderColor = [Drawing.Color]::FromArgb(52, 211, 153)

$pub = New-Object Windows.Forms.Button; $pub.Text = 'Publish to website'; $pub.Location = '20,452'; $pub.Size = New-Object Drawing.Size(572, 40); $pub.FlatStyle = 'Flat'; $pub.Font = New-Object Drawing.Font('Segoe UI', 10.5, [Drawing.FontStyle]::Bold)
$pub.ForeColor = [Drawing.Color]::FromArgb(26, 18, 3); $pub.BackColor = [Drawing.Color]::FromArgb(90, 80, 50); $pub.Enabled = $false
$status = New-Object Windows.Forms.Label; $status.Location = '20,498'; $status.Size = New-Object Drawing.Size(572, 22); $status.ForeColor = [Drawing.Color]::FromArgb(160, 168, 180)
$f.Controls.AddRange(@($h, $sub, $lb, $al, $tb, $pub, $status))

$up.Add_Click({ $i = $lb.SelectedIndex; if ($i -gt 0) { $c = $clips[$i]; $clips.RemoveAt($i); $clips.Insert($i - 1, $c); Show-Clips ($i - 1); Set-Dirty } })
$down.Add_Click({ $i = $lb.SelectedIndex; if ($i -ge 0 -and $i -lt $clips.Count - 1) { $c = $clips[$i]; $clips.RemoveAt($i); $clips.Insert($i + 1, $c); Show-Clips ($i + 1); Set-Dirty } })
$rm.Add_Click({
  $i = $lb.SelectedIndex; if ($i -lt 0) { $status.Text = 'Click a clip in the list first.'; return }
  if ([Windows.Forms.MessageBox]::Show("Remove this clip from the Spotlight?`n`n" + $clips[$i].Label, 'Remove clip', 'YesNo', 'Question') -eq 'Yes') { $clips.RemoveAt($i); Show-Clips ([Math]::Min($i, $clips.Count - 1)); Set-Dirty }
})
$add.Add_Click({
  $id = Get-ClipId $tb.Text
  if (-not $id) { $status.Text = 'That does not look like a YouTube link. Copy the Share link of the Short and paste it.'; return }
  foreach ($c in $clips) { if ($c.Id -eq $id) { $status.Text = 'That clip is already in the list.'; return } }
  $status.Text = 'Checking the clip on YouTube...'; $f.Refresh()
  $t = Get-ClipTitle $id
  if (-not $t) { $status.Text = 'YouTube did not find that clip. Is it public (or unlisted) and the link right?'; return }
  $clips.Insert(0, [pscustomobject]@{ Id = $id; Label = $t }); $tb.Text = ''; Show-Clips 0; Set-Dirty
})
$tb.Add_KeyDown({ if ($_.KeyCode -eq 'Enter') { $add.PerformClick(); $_.SuppressKeyPress = $true } })
$pub.Add_Click({
  if ($clips.Count -eq 0) { $status.Text = 'Keep at least one clip.'; return }
  $pub.Enabled = $false; $f.UseWaitCursor = $true
  try {
    Save-Clips
    $status.Text = 'Building the website (about 1 minute)...'; $f.Refresh()
    $py = (Get-Command python -ErrorAction SilentlyContinue).Source; if (-not $py) { $py = "$env:LOCALAPPDATA\Python\bin\python.exe" }
    $p = Start-Process -FilePath $py -ArgumentList ('"' + (Join-Path $Site 'build.py') + '"') -WorkingDirectory $Site -NoNewWindow -Wait -PassThru
    if ($p.ExitCode -ne 0) { throw 'The website build failed. Nothing was published. Ask Claude to look at it.' }
    $status.Text = 'Publishing...'; $f.Refresh()
    Push-Location $Site
    git add -- spotlight.txt public i18n 2>$null
    git commit -q -m 'GSL Spotlight: clips updated with Spotlight Manager' 2>$null
    git push -q 2>$null
    $ok = $LASTEXITCODE -eq 0
    Pop-Location
    if (-not $ok) { throw 'Saved, but sending to the website failed (internet or GitHub sign-in). Ask Claude to push it.' }
    $status.Text = 'Done. The website shows the new clips in about 1 minute (Ctrl + F5 to refresh).'
    $pub.BackColor = [Drawing.Color]::FromArgb(90, 80, 50)
  } catch {
    $status.Text = [string]$_.Exception.Message; $pub.Enabled = $true
  } finally { $f.UseWaitCursor = $false }
})
$f.Add_FormClosing({
  if ($pub.Enabled -and [Windows.Forms.MessageBox]::Show('You have changes that are not published. Close anyway?', 'GSL Spotlight Manager', 'YesNo', 'Warning') -ne 'Yes') { $_.Cancel = $true }
})

Load-Clips; Show-Clips 0
[void]$f.ShowDialog()
