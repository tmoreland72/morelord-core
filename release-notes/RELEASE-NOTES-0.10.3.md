# 0.10.3

## What Changed

### Fixes

- Core's background-render guard and Game Master's tray patches now share Core's libWrapper-aware method registration. Background refreshes restore inherited focus methods.
- libWrapper remains optional; worlds without it retain the existing window behavior.

## Verification

- Verified in Dev1 on Foundry 14.371 / D&D5e 6.1.2 with Monk's Little Details 14.01, libWrapper 1.13.5.1, and all nine Morelord modules enabled.
- Reproduced the old wrapping warning; corrected startup and window interactions reported no Morelord conflicts.
