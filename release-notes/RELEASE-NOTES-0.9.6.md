# Morelord Core 0.9.6

## What Changed

### Fixed

- Restore Morelord tool icons to the Token Controls submenu after customer feedback identified the separate Morelord Tools menu as a quality-of-life regression. Tools remain directly accessible alongside the native token tools, retain their existing visibility rules, and stay alphabetically ordered.
- Keep the GM-only Morelord Modules window available under Token Controls, using the king/crown icon previously used by the Morelord Tools menu.
- Opening a Morelord tool preserves Token Controls and the selected native token tool.

## Verification

- Verified in Dev1 on Foundry VTT 14.371 and D&D 5e 6.1.2.
- Repeatable Core shared-runner regression verifies native tool preservation, registered module buttons, exactly-once activation, and the Morelord Modules king/crown button.
- Core automated tests, affected module registration tests, and the shared design-system check pass.
