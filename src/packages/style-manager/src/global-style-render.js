import { isEmpty, isObject, set, unset } from 'lodash';
import memize from 'memize';
import { Utils } from './core/utils';
import { dynamicStylesTransforms } from './dynamic-styles';
import { HeadlessStyleManager } from './manager';
import { StyleRender } from './style-render';
import { getFilteredTypes } from './types';
import { createWorkerPromise } from './worker';

const BODY_SELECTOR = '';

const removeDisabledRules = memize( ( style = {} ) => {
	const disabled = style?.disabled || {};

	if ( isEmpty( disabled ) ) {
		return style;
	}

	style = window.structuredClone( style );
	const disabledRules = Object.keys( disabled )
		.filter( ( item ) => disabled?.[ item ] )
		.reduce( ( result, item ) => {
			if ( item === 'headings' ) {
				result = result.concat( [
					'h1',
					'h2',
					'h3',
					'h4',
					'h4',
					'h5',
					'h6',
				] );
			} else {
				result.push( item );
			}
			return result;
		}, [] );

	if ( disabledRules.length ) {
		const bodyStyle = style?.descendants?.body || {};

		disabledRules.forEach( ( rule ) =>
			unset( bodyStyle, `typography.holders.${ rule }` )
		);

		for ( const mediaItem in bodyStyle.media ) {
			disabledRules.forEach( ( rule ) =>
				unset(
					bodyStyle,
					`${ mediaItem }.typography.holders.${ rule }`
				)
			);
		}

		style = set( style, 'descendants.body', bodyStyle );
	}

	return style;
} );

const prefixSelector = ( selector, prefix ) => {
	return selector
		.split( ',' )
		.map( ( sel ) => {
			sel = sel.trim();

			if ( sel.indexOf( '.woocommerce ' ) === 0 ) {
				sel = sel.replace( '.woocommerce', '' );
			}

			return `${ prefix } ${ sel }`;
		} )
		.join( ',' );
};

const prefixElementSelectors = ( selector, prefix ) => {
	let response;
	if ( isObject( selector ) ) {
		response = {};
		Object.keys( selector ).forEach( ( sel ) => {
			response[ sel ] = prefixSelector( selector[ sel ], prefix );
		} );
	} else {
		response = prefixSelector( selector, prefix );
	}

	return response;
};

// Adds `exclude( part )` to every comma part of each state's selector.
const excludeFromSelector = ( selector, exclude ) =>
	isObject( selector )
		? Object.fromEntries(
				Object.entries( selector ).map( ( [ state, value ] ) => [
					state,
					value
						.split( ',' )
						.map( ( sel ) => sel.trim() )
						.map( ( sel ) => `${ sel }${ exclude( sel ) }` )
						.join( ',' ),
				] )
		  )
		: selector;

// The editor's own UI buttons ( WP components: placeholders, the embed form, appenders ) are buttons too.
const EDITOR_UI_BUTTON = ':not(.components-button)';

// The offscreen menu icon as well, only on the `button` parts ( as before, so the input parts keep their specificity ).
const editorFormButtonExcluded = ( sel ) =>
	sel.indexOf( 'button' ) === 0
		? `${ EDITOR_UI_BUTTON }:not(.kubio-offscreen-icon-wrapper)`
		: EDITOR_UI_BUTTON;

// The types.json selectors ( what PHP prints on the frontend, with its core / WooCommerce exclusions ) plus the
// editor-only exclusions, so the editor and the frontend skip the same buttons.
const mapSelector = ( selector, styledElement ) => {
	const { elementsEnum: styledElementsEnum } =
		getFilteredTypes().definitions.globalStyle;

	switch ( styledElement ) {
		case styledElementsEnum.FORM_BUTTON:
			return excludeFromSelector( selector, editorFormButtonExcluded );
		case styledElementsEnum.FORM_SUBMIT_BUTTON:
		case styledElementsEnum.FORM_RESET_BUTTON:
			return excludeFromSelector( selector, () => EDITOR_UI_BUTTON );
	}

	return selector;
};

const prefixStyledElements = ( styledElements ) => {
	const result = {};
	Object.keys( styledElements ).forEach( ( key ) => {
		const data = styledElements[ key ];

		if ( key === 'body' ) {
			result[ key ] = {
				...data,
				selector: `${ BODY_SELECTOR }`,
			};
		} else {
			let prefix = BODY_SELECTOR;

			if ( data.withKubioBlockPrefix ) {
				prefix = `[data-kubio]`;
			}

			result[ key ] = {
				...data,
				selector: data.isGlobalSelector
					? data.selector
					: prefixElementSelectors(
							mapSelector( data.selector, key ),
							prefix
					  ),
			};
		}
	} );

	return result;
};

const styleManager = new HeadlessStyleManager( {
	availableSheets: [ 'global', 'dynamic' ],
} );

class GlobalStyleRender extends StyleRender {
	constructor( options ) {
		const mainAttribute = {
			...options,
			style: removeDisabledRules( options?.style ),
		};

		let {
			elementsByName: styledElementsByName,
			elementsEnum: styledElementsEnum,
		} = getFilteredTypes().definitions.globalStyle;

		styledElementsByName = prefixStyledElements( styledElementsByName );

		const normalized = Utils.normalizeData( {
			mainAttribute,
			styledElementsByName,
			styledElementsEnum,
		} );

		super( {
			styledElementsByName,
			styledElementsEnum,
			wrapperElement: false,
			model: {
				...( normalized?.model || {} ),
				globalStyle: true,
			},
		} );
	}

	getDynamicStyle( { vSpaceByMedia, hSpaceByMedia } ) {
		const { elementsEnum: styledElementsEnum } =
			getFilteredTypes().definitions.globalStyle;
		const globalStyles = {
			[ styledElementsEnum.V_SPACE_NEGATIVE ]:
				dynamicStylesTransforms.vSpace( vSpaceByMedia, true ),
			[ styledElementsEnum.V_SPACE_NEGATIVE_TOP ]:
				dynamicStylesTransforms.vSpace( vSpaceByMedia, true, true ),
			[ styledElementsEnum.V_SPACE ]:
				dynamicStylesTransforms.vSpace( vSpaceByMedia ),
			[ styledElementsEnum.H_SPACE_GROUP ]:
				dynamicStylesTransforms.hSpaceParent( hSpaceByMedia ),
			[ styledElementsEnum.H_SPACE ]:
				dynamicStylesTransforms.hSpace( hSpaceByMedia ),
		};

		return globalStyles;
	}

	export( dynamicStyle = null ) {
		const style = this.model.style?.shared;
		const css = {};

		css.global = this.convertStyleToCss( style, {
			styledElementsByName: this.styledElementsByName,
			styleType: `global`,
		} );

		if ( dynamicStyle ) {
			css.dynamic = this.convertStyleToCss(
				StyleRender.normalizeDynamicStyle(
					this.getDynamicStyle( dynamicStyle )
				),
				{
					styledElementsByName: this.styledElementsByName,
					styleType: `global`,
				}
			);
		}

		return css;
	}

	render( dynamicStyle, onFinish ) {
		applyGlobalCss( this.export( dynamicStyle, '' ), onFinish );
	}
}

const applyGlobalCss = ( cssByType, onFinish ) => {
	styleManager.updateGlobalRules( `global`, cssByType?.global );
	styleManager.updateDynamicRules( `global`, cssByType?.dynamic );
	styleManager.updateRules( { callback: onFinish } );
};

// the block styles worker: the global request goes before the blocks' on the load, so it comes back first
const worker = createWorkerPromise( 'block-style-renderer' );

/**
 * Renders the global style CSS in the styles worker once it has loaded ( a render is ~35ms on the main thread, the
 * global style edits ), the main thread only applies it. Before the worker loads, without one, or when it fails,
 * renders on the main thread.
 *
 * @param {Object}                data         The global style data ( GlobalStyleRender options ).
 * @param {Object}                dynamicStyle { vSpaceByMedia, hSpaceByMedia }.
 * @param {(css: string) => void} onFinish     Called with the global CSS, after the rules are applied.
 */
const renderGlobalStyle = ( data, dynamicStyle, onFinish ) => {
	const renderOnMainThread = () =>
		new GlobalStyleRender( data ).render( dynamicStyle, onFinish );

	// a worker still loading its scripts answers seconds later in Firefox ( the global CSS came ~4s after the
	// editor was ready ): the first render does not wait for it
	if ( ! worker || ! worker.isLoaded() ) {
		renderOnMainThread();
		return;
	}

	worker( 'EXPORT_GLOBAL_CSS', { data, dynamicStyle } )
		.then( ( cssByType ) => applyGlobalCss( cssByType, onFinish ) )
		.catch( renderOnMainThread );
};

export { GlobalStyleRender, renderGlobalStyle };
