import type {} from 'com.hirotakaio.ui-library'

export default plugin({
  start({ unscoped }) {
    const ui = unscoped.hirotakaUI

    const clampedValue = ui.clamp(18, 0, 16)
    const mergedStyles = ui.mergeStyles(
      { padding: ui.tokens.spacing.md, borderRadius: ui.tokens.radius.md },
      { padding: ui.tokens.spacing.lg },
    )

    console.info('[Hirotaka UI Demo] Library version:', ui.version)
    console.info('[Hirotaka UI Demo] Spacing tokens:', ui.tokens.spacing)
    console.info('[Hirotaka UI Demo] Radius tokens:', ui.tokens.radius)
    console.info('[Hirotaka UI Demo] clamp(18, 0, 16):', clampedValue)
    console.info('[Hirotaka UI Demo] merged styles:', mergedStyles)

    if (clampedValue !== 16) {
      throw new Error('[Hirotaka UI Demo] clamp() returned an unexpected value')
    }

    if (
      mergedStyles.padding !== ui.tokens.spacing.lg ||
      mergedStyles.borderRadius !== ui.tokens.radius.md
    ) {
      throw new Error('[Hirotaka UI Demo] mergeStyles() returned unexpected values')
    }

    console.info('[Hirotaka UI Demo] All library checks passed.')
  },
})
