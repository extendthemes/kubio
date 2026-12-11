/**
 * Look up elements from a component option without ever building HTML.
 *
 * Component options come from markup: the autoloader starts a component on any [data-kubio-component] element ( user
 * content too ) and deep merges its data-* attributes and data-kubio-settings into the options. `$( string )` builds a
 * string whose first non-space character is `<` as HTML and runs its inline handlers ( `<img src=x onerror=…>` );
 * `$( document ).find( string )` only ever evaluates it as a selector.
 *
 * @param {string|Element|Array<Element>|Object} value    A selector string, an Element, a jQuery set or an array of Elements.
 * @param {?Object}                              fallback What an invalid selector or any other value gives; an empty set by default.
 * @return {?Object} The matched elements ( a jQuery set ), or `fallback`.
 */
export function findBySelector( value, fallback ) {
	const $ = window.jQuery;
	const none = arguments.length > 1 ? fallback : $();

	if ( typeof value === 'string' ) {
		try {
			return $( document ).find( value );
		} catch ( error ) {
			return none;
		}
	}

	if (
		value instanceof $ ||
		isElement( value ) ||
		( Array.isArray( value ) && value.every( isElement ) )
	) {
		// eslint-disable-next-line kubio/no-unsafe-jquery-html -- a jQuery set or Elements, checked above
		return $( value );
	}

	return none;
}

function isElement( value ) {
	return (
		!! value &&
		typeof value === 'object' &&
		( value.nodeType === 1 || value.nodeType === 9 || value === window )
	);
}
