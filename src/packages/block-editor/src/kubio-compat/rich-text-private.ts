// kubio: file added by Kubio ( the rich-text private APIs the 7.2 fork uses, with WP 7.0 / 7.1 fallbacks )
//
// Core's own ones are used when core has them in the 7.2 shape, so on 7.2 the contexts and listeners are the very objects
// core's useRichText and core blocks share. On WP 7.0 / 7.1 they come from the 7.2 copies in ./rich-text, which the fork
// uses together ( its providers, its event listeners, its RichTextShortcut export ).
import { privateApis as richTextPrivateApis } from '@wordpress/rich-text';
import { unlock } from '../lock-unlock';
import { subscribeOwnedListener as vendoredSubscribeOwnedListener } from './rich-text/subscribe-owned-listener';
import { ownsSelection as vendoredOwnsSelection } from './rich-text/owns-selection';
import {
	KeyboardShortcutContext as VendoredKeyboardShortcutContext,
	InputEventContext as VendoredInputEventContext,
} from './rich-text/contexts';
import { RichTextShortcut as VendoredRichTextShortcut } from './rich-text/keyboard-shortcut';
import { RichTextInputEvent as VendoredRichTextInputEvent } from './rich-text/input-event';
import {
	shortcutsListener as vendoredShortcutsListener,
	inputEventsListener as vendoredInputEventsListener,
} from './rich-text/event-listeners';
import { useFormatTypes as vendoredUseFormatTypes } from './rich-text/use-format-types';

const core: any = richTextPrivateApis ? unlock( richTextPrivateApis ) : {};

// the contexts, the components that read them and the listeners go together: all core's, or all vendored. Core's
// only in their 7.2 shape ( Sets, the listeners take the Set ): WP 7.1 has them with refs ( props.current.keyboardShortcuts
// .current ), which the 7.2 fork's providers don't give. useFormatTypes came with that shape, so it marks it
const hasCoreEventContexts =
	!! core.KeyboardShortcutContext && !! core.useFormatTypes;

export const KeyboardShortcutContext = hasCoreEventContexts
	? core.KeyboardShortcutContext
	: VendoredKeyboardShortcutContext;
export const InputEventContext = hasCoreEventContexts
	? core.InputEventContext
	: VendoredInputEventContext;
export const RichTextShortcut = hasCoreEventContexts
	? core.RichTextShortcut
	: VendoredRichTextShortcut;
export const RichTextInputEvent = hasCoreEventContexts
	? core.RichTextInputEvent
	: VendoredRichTextInputEvent;
export const shortcutsListener = hasCoreEventContexts
	? core.shortcutsListener
	: vendoredShortcutsListener;
export const inputEventsListener = hasCoreEventContexts
	? core.inputEventsListener
	: vendoredInputEventsListener;

export const subscribeOwnedListener: typeof vendoredSubscribeOwnedListener =
	core.subscribeOwnedListener ?? vendoredSubscribeOwnedListener;
export const ownsSelection: typeof vendoredOwnsSelection =
	core.ownsSelection ?? vendoredOwnsSelection;
// missing on WP 7.0 / 7.1
export const useFormatTypes: typeof vendoredUseFormatTypes =
	core.useFormatTypes ?? vendoredUseFormatTypes;

// core only: useRichText is there on every supported version; getDomPositionKey is 7.2+ ( undefined before, its
// users skip the cross-block selection sync )
export const useRichText = core.useRichText;
export const getDomPositionKey = core.getDomPositionKey;
