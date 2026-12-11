/**
 * A copy of the block-editor fork's components/iframe/clone-event.ts ( Gutenberg #85263, WP 7.2 ), for Kubio's
 * own canvas iframe. Keep the two in sync when the fork is synced.
 *
 * Only the members of each `*EventInit` dictionary are copied: copying every field of the source event leads
 * to bugs ( WebKit rejects `KeyboardEvent` clones with the legacy `keyIdentifier` set ).
 */
const EVENT_FIELDS = [ 'bubbles', 'cancelable', 'composed' ];

const UI_EVENT_FIELDS = [ ...EVENT_FIELDS, 'detail', 'view' ];

const MOUSE_EVENT_FIELDS = [
	...UI_EVENT_FIELDS,
	'screenX',
	'screenY',
	'clientX',
	'clientY',
	'ctrlKey',
	'shiftKey',
	'altKey',
	'metaKey',
	'button',
	'buttons',
	'relatedTarget',
	'movementX',
	'movementY',
];

const DRAG_EVENT_FIELDS = [ ...MOUSE_EVENT_FIELDS, 'dataTransfer' ];

const POINTER_EVENT_FIELDS = [
	...MOUSE_EVENT_FIELDS,
	'pointerId',
	'width',
	'height',
	'pressure',
	'tangentialPressure',
	'tiltX',
	'tiltY',
	'twist',
	'altitudeAngle',
	'azimuthAngle',
	'pointerType',
	'isPrimary',
];

const KEYBOARD_EVENT_FIELDS = [
	...UI_EVENT_FIELDS,
	'key',
	'code',
	'location',
	'repeat',
	'isComposing',
	'ctrlKey',
	'shiftKey',
	'altKey',
	'metaKey',
	// Deprecated, but still widely read, and they default to 0 if omitted.
	'charCode',
	'keyCode',
	'which',
];

// The members to copy, by the event interface. An interface missing here copies only the base members.
const EVENT_FIELDS_BY_INTERFACE = {
	Event: EVENT_FIELDS,
	UIEvent: UI_EVENT_FIELDS,
	MouseEvent: MOUSE_EVENT_FIELDS,
	DragEvent: DRAG_EVENT_FIELDS,
	PointerEvent: POINTER_EVENT_FIELDS,
	KeyboardEvent: KEYBOARD_EVENT_FIELDS,
};

// Only reachable via getModifierState(), so a field copy misses them.
const MODIFIER_MEMBERS = {
	modifierAltGraph: 'AltGraph',
	modifierCapsLock: 'CapsLock',
	modifierNumLock: 'NumLock',
	modifierScrollLock: 'ScrollLock',
	modifierFn: 'Fn',
	modifierSymbol: 'Symbol',
};

/**
 * Copies an iframe document event into an event of the parent document, ready to dispatch on the `<iframe>`.
 *
 * @param {Event}             event Event from the iframe document.
 * @param {HTMLIFrameElement} frame The `<iframe>` element the copy is dispatched on.
 * @return {Event} The copy, created in the parent window's realm.
 */
export function cloneEvent( event, frame ) {
	// By the interface the event implements, not its type: `click` can be a `PointerEvent` or a `MouseEvent`.
	const interfaceName = Object.getPrototypeOf( event ).constructor.name;
	const init = {};

	for ( const field of EVENT_FIELDS_BY_INTERFACE[ interfaceName ] ??
		EVENT_FIELDS ) {
		init[ field ] = event[ field ];
	}

	if ( 'getModifierState' in event ) {
		for ( const [ member, modifier ] of Object.entries(
			MODIFIER_MEMBERS
		) ) {
			init[ member ] = event.getModifierState( modifier );
		}
	}

	// Mouse coordinates relative to the parent window, so Draggable and the like don't jump over the canvas.
	if ( event instanceof frame.contentDocument.defaultView.MouseEvent ) {
		const rect = frame.getBoundingClientRect();
		init.clientX += rect.left;
		init.clientY += rect.top;
	}

	const Constructor = window[ interfaceName ] || window.Event;
	const clone = new Constructor( event.type, init );
	if ( event.defaultPrevented ) {
		clone.preventDefault();
	}
	return clone;
}
