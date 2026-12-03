# Morelord Core 0.9.7

## What Changed

### Improvements

- Share single-selection training and multiple-selection specialty picking through one Core component.
- Share numeric controls with input-defined increments, bounds explanations, and repeat-safe initialization.
- Allow inventory consumers to supply a material stacking identity while retaining item-state and container checks.
- Include Game Master and shared picker/stepper/help components in the design-system boundary check; exclude temporary working copies.

## Verification

- Automated Core and affected-module tests pass. The design-system boundary check passes for all seven feature modules.
- Repeatable in-game checks are provided for shared controls, Downtime training, and Craftworks inventory and transport.
- In verified Dev1 on Foundry 14.371 / D&D5e 6.1.2, eight live checks passed using the standalone Chrome harness. Shared controls, Downtime selection, Craftworks inventory and explicit-GM transport, and Game Master narrow-card bounds passed. All three generator steppers passed a separate live interaction pass.
- A real second-player multiplayer pass and individual Harvest/confirmation workflows remain outstanding; this is not a full multiplayer certification.
- This version is prepared on the development branch only; it has not been published. Website documentation source is updated, with deployment and live verification pending.
