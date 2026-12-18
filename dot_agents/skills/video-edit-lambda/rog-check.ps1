# Read-only: may a render that can wait use the ROG now? Prints free or busy: <reasons>. See rog.md.
$ErrorActionPreference = 'Stop'
try {
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class RogWts {
  [DllImport("kernel32.dll")] static extern uint WTSGetActiveConsoleSessionId();
  [DllImport("wtsapi32.dll")] static extern bool WTSQuerySessionInformationW(IntPtr h, uint id, int cls, out IntPtr b, out uint n);
  [DllImport("wtsapi32.dll")] static extern void WTSFreeMemory(IntPtr p);
  // WTSSessionInfoEx: flags 0 locked, 1 unlocked; LastInputTime 0 = not reported
  public static long[] Console() {
    IntPtr b; uint n; uint id = WTSGetActiveConsoleSessionId();
    if (id == 0xFFFFFFFF) return new long[] { -2, 0, 0 };
    if (!WTSQuerySessionInformationW(IntPtr.Zero, id, 25, out b, out n)) return new long[] { -3, 0, 0 };
    if (n < 208 || Marshal.ReadInt32(b, 0) != 1) { WTSFreeMemory(b); return new long[] { -4, 0, 0 }; }
    long flags = Marshal.ReadInt32(b, 16), last = Marshal.ReadInt64(b, 192), now = Marshal.ReadInt64(b, 200);
    WTSFreeMemory(b); return new long[] { flags, last, now }; }
}
'@
$why = @()
$c = [RogWts]::Console()
if ($c[0] -lt 0) { $why += 'console session unknown' }  # -2 also during a user switch: fail closed
elseif ($c[0] -ne 0) {
  if ($c[1] -gt 0) { $idle = ($c[2] - $c[1]) / 600000000; if ($idle -lt 15) { $why += "unlocked, input $([math]::Round($idle)) min ago" } }
  elseif (-not $GoAhead) { $why += 'unlocked, idle time not reported' } }
$apps = '*\steamapps\common\*', '*\Epic Games\*', '*\Riot Games\*', '*\XboxGames\*', '*\Ableton*', '*\obs-studio\*'
$busyApp = Get-Process -ErrorAction SilentlyContinue | Where-Object { $p = $_.Path; ($_.Name -match '^(obs64|Ableton Live.*)$') -or ($p -and ($apps | Where-Object { $p -like $_ })) } | Select-Object -First 1
if ($busyApp) { $why += 'running ' + $busyApp.Name }
if (-not $InJob) {
  $cpu = (Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average
  if ($null -eq $cpu -or $cpu -ge 20) { $why += "cpu $cpu%" }
  $gpu = (& nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits | Select-Object -First 1).Trim()
  if ($gpu -notmatch '^\d+$' -or [int]$gpu -ge 10) { $why += "gpu '$gpu'" }
  if (Test-Path ~\video-render\slot) { $why += 'slot taken: ' + (Get-Content ~\video-render\slot\owner.txt -Raw -ErrorAction SilentlyContinue) } }
if ($why) { 'busy: ' + ($why -join '; ') } else { 'free' }
} catch { 'busy: check failed: ' + $_.Exception.Message }
