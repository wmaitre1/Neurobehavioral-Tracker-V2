import { CollectionNode } from 'react-aria/private/collections/BaseCollection'

/**
 * Development-only compatibility fix.
 *
 * React 19.2+ development builds record "Performance Track" entries and, while doing so,
 * diff a re-rendered component's props by reading every property. React Aria's collection
 * nodes (used by ComboBox, ListBox, Tabs…) deliberately throw from `childNodes`, so picking
 * an option crashed rendering under `npm run dev`. Production builds never run this code
 * (the block is removed at build time), so behaviour there is unchanged.
 *
 * Remove once React Aria or React resolves the interaction upstream.
 */
if (import.meta.env.DEV) {
  Object.defineProperty(CollectionNode.prototype, 'childNodes', {
    configurable: true,
    get() {
      return undefined
    },
  })
}
