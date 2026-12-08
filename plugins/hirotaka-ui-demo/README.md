# Hirotaka UI Library Demo

A small developer-focused plugin that checks the published Hirotaka UI Library API when it starts.

## What it checks

- Reads the shared spacing and radius tokens.
- Tests `clamp()` with a value outside the requested range.
- Tests that `mergeStyles()` applies later styles over earlier ones.
- Logs the results to the developer console.

The plugin does not modify Discord messages or add interface elements. It is intended as a simple integration check for the library.

## Dependency

This demo depends on `com.hirotakaio.ui-library` with the compatible version range `>=1 <2`.
