/*
 * The Pro upgrade modal, as a portable unit.
 *
 * To reuse this in another plugin: copy this folder, import the default export,
 * hand it translated strings and URLs. Nothing inside needs editing. If the
 * colours need to change, override the custom properties documented at the top of
 * pro-modal.css on `.pro-modal` from your own stylesheet.
 *
 * The stylesheet is imported here rather than by the component, so it is bundled
 * once no matter how many places render the modal, and so a consumer that only
 * wants the hooks does not drag the CSS in with them.
 */

import './pro-modal.css';

export { default } from './ProModal';
export { default as ProModal } from './ProModal';
export { default as useCountdown } from './useCountdown';
export { default as useModalBehavior } from './useModalBehavior';
