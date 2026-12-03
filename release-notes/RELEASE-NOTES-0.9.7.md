# Morelord Core 0.9.7

## What Changed

### Improvements

- Share single-selection training and specialty picking through Core.
- Improve numeric controls with input-defined increments, repeat-safe initialization, bound explanations, and compact sizing.
- Use the standard orange primary action for Yes confirmations while destructive actions still default to No.
- Allow inventory consumers to supply a material stacking identity while preserving item state and container checks.
- Expand design-system verification and remove obsolete local-documentation assets.
- Validate release exclusions and omit historical generated artifacts from source distribution.

## Verification

- Verified in Dev1 on Foundry 14.371 with D&D5e 6.1.2; supported minimum and maximum bounds are preserved.
- Automated regression and shared design-system checks pass. Separate real-player multiplayer coverage remains outside this release verification.
