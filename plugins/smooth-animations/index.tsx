/**
 * Smooth Animations — navigation-safe release.
 *
 * Do not patch React Native Animated.timing or Reanimated.withTiming globally.
 * Those APIs are shared by Discord's entire UI, not only server/channel
 * navigation. Changing every animation duration cannot remove the synchronous
 * rendering or data-loading work that can freeze navigation.
 *
 * This release intentionally leaves Discord's native animation pipeline
 * untouched until a stable, navigation-specific public hook is available.
 */
export default plugin({
  start({ logger }) {
    logger.log(
      'Smooth Animations 2.2.0 loaded in navigation-safe mode. Global animation overrides are disabled.',
    )
  },
})
