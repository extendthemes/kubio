// A block's position: its `position` prop (Advanced → Layout → Position) — the kind as a class a device on the element
// the block places (`kubio-position-sticky-on-desktop`…, drawn by block-library's _position.scss), the offsets as that
// element's style. The element is the one the block's elementsByName marks `position: true`, else its wrapper (a
// column: its container, which its own CSS keeps as tall as what it holds while it sticks). Not the z-index: Kubio's own
// (Misc → Z Index) is the element's style, and stays so. Twin of Kubio\Core\Utils::positionByMedia & co. and
// StyleRender::withPositionStyle.

import { medias } from '../medias';

const POSITION_TYPES = [ 'static', 'relative', 'absolute', 'sticky', 'fixed' ];
const POSITION_FIELDS = [ 'type', 'top', 'right', 'bottom', 'left' ];
const POSITION_OFFSETS = [ 'top', 'right', 'bottom', 'left' ];

const isSet = ( value ) =>
	value !== undefined && value !== null && value !== '';
const asObject = ( value ) =>
	value && typeof value === 'object' && ! Array.isArray( value ) ? value : {};

// A part sticking at the top stops under a stuck navigation: its Top offset plus `--kubio-sticky-navigation-height`
// (how far down the screen the stuck bar reaches, written by the navigation's frontend script; 0 when none is stuck).
// At 0 it slid under the site's fixed bar. The control keeps showing the offset as set. Twin of
// StyleRender::underStuckNavigation.
const STUCK_NAVIGATION = 'var(--kubio-sticky-navigation-height, 0px)';
const underStuckNavigation = ( top ) => {
	const own = asObject( top );
	const value = top && typeof top === 'object' ? own.value : top;
	if ( ! isSet( value ) ) {
		return top;
	}
	let css = String( value ).trim();
	if ( ! /^(calc|clamp|min|max|var|env)\(/i.test( css ) && ! /[a-z%)]$/i.test( css ) ) {
		css += isSet( own.unit ) ? own.unit : 'px';
	}
	return { ...own, value: `calc(${ STUCK_NAVIGATION } + ${ css })`, unit: '' };
};

/**
 * The position prop at each device, field by field: a field a device doesn't set is the desktop's (as getPathByMedia
 * falls back), so a type set on a phone alone keeps the desktop's offsets. `props` is a block's `props` (or `_props`).
 *
 * @param {Object} props
 * @return {Object} { desktop: { type, top… }, tablet: {…}, mobile: {…} }
 */
const positionByMedia = ( props ) => {
	const all = asObject( props );
	const desktop = asObject( all.position );
	const byMedia = {};
	medias.forEach( ( { id } ) => {
		const own =
			id === 'desktop'
				? desktop
				: asObject( all.media?.[ id ]?.position );
		const at = {};
		POSITION_FIELDS.forEach( ( field ) => {
			const value = isSet( own[ field ] )
				? own[ field ]
				: desktop[ field ];
			if ( isSet( value ) ) {
				at[ field ] = value;
			}
		} );
		byMedia[ id ] = at;
	} );
	return byMedia;
};

/**
 * The position's classes by device.
 *
 * @param {Object} byMedia { desktop: { type, top… }, tablet: {…}, mobile: {…} }
 * @return {string[]} the classes
 */
const mapPositionClassesByMedia = ( byMedia ) =>
	Object.entries( byMedia || {} )
		.map( ( [ media, position ] ) =>
			POSITION_TYPES.includes( position?.type )
				? `kubio-position-${ position.type }-on-${ media }`
				: ''
		)
		.filter( Boolean );

/**
 * The element a block places: the one its elementsByName marks `position: true`, else its wrapper.
 *
 * @param {Object} styledElementsByName the block's elementsByName
 * @return {string|null} the element name
 */
const positionElementName = ( styledElementsByName ) => {
	let wrapper = null;
	for ( const [ name, element ] of Object.entries(
		styledElementsByName || {}
	) ) {
		if ( element?.position ) {
			return name;
		}
		if ( ! wrapper && element?.wrapper ) {
			wrapper = name;
		}
	}
	return wrapper;
};

/**
 * A style with the position prop's offsets on the element the block places, at each device where it is positioned
 * (not `static`). A new object along the path it writes: the style passed in is the block's attribute, never changed.
 *
 * @param {Object} style
 * @param {Object} props
 * @param {Object} styledElementsByName
 * @return {Object} the style to render
 */
const withPositionStyle = ( style, props, styledElementsByName ) => {
	const element = positionElementName( styledElementsByName );
	if ( ! element || ! props || typeof props !== 'object' ) {
		return style;
	}
	let result = style;
	Object.entries( positionByMedia( props ) ).forEach(
		( [ media, position ] ) => {
			if ( ! isSet( position.type ) || position.type === 'static' ) {
				return;
			}
			const leaf = {};
			POSITION_OFFSETS.forEach( ( side ) => {
				if ( isSet( position[ side ] ) ) {
					leaf[ side ] = position[ side ];
				}
			} );
			if ( ! Object.keys( leaf ).length ) {
				return;
			}
			if ( position.type === 'sticky' && isSet( leaf.top ) ) {
				leaf.top = underStuckNavigation( leaf.top );
			}
			const base = asObject( result );
			const descendants = asObject( base.descendants );
			const own = asObject( descendants[ element ] );
			const next =
				media === 'desktop'
					? { ...own, ...leaf }
					: {
							...own,
							media: {
								...asObject( own.media ),
								[ media ]: {
									...asObject( own.media?.[ media ] ),
									...leaf,
								},
							},
					  };
			result = {
				...base,
				descendants: { ...descendants, [ element ]: next },
			};
		}
	);
	return result;
};

export {
	underStuckNavigation,
	POSITION_TYPES,
	positionByMedia,
	mapPositionClassesByMedia,
	positionElementName,
	withPositionStyle,
};
