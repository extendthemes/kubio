import { LodashBasic } from './core/lodash-basic';
import { Config, Utils } from './core/utils';
import { statesById } from './states';
import { StyleParser } from './style-parser';
import { types } from './types';
import { differenceObj } from './utils/difference-object';
import { keepWholeShadows } from './utils';
import { cleanCustomCss } from './utils/custom-css';

class ElementStyleStateRender {
	constructor( name, style ) {
		this.name = name;
		this.style = style;
	}

	toCss( options = null ) {
		// console.error('options ->', options);
		return StyleParser.getInstance().transform(
			LodashBasic.omit( this.style, 'ancestor' ),
			options
		);
	}
}

class ElementStyleMediaRender {
	static DEFAULT_STATE = 'normal';

	name;
	style;
	byState = {};

	constructor( mediaName, mediaStyle, desktopMediaRender = null ) {
		this.name = mediaName;
		this.style = mediaStyle;

		// tablet / mobile inherit the desktop style, like the PHP twin ( StyleRender.php ): a device value that is only
		// part of a style ( a sticky gradient changed on tablet: the image, not the type ) still renders
		if ( desktopMediaRender?.style && mediaStyle ) {
			mediaStyle = LodashBasic.mergeSkipSeqArray(
				{},
				desktopMediaRender.style,
				mediaStyle
			);
		}

		if ( mediaStyle ) {
			const defaultStateStyle =
				mediaStyle[ ElementStyleMediaRender.DEFAULT_STATE ];
			LodashBasic.each( mediaStyle, ( stateStyle, stateName ) => {
				if ( Object.keys( stateStyle ) ) {
					this.byState[ stateName ] = new ElementStyleStateRender(
						stateName,
						keepWholeShadows(
							LodashBasic.merge(
								{},
								defaultStateStyle,
								stateStyle
							),
							[ defaultStateStyle, stateStyle ]
						)
					);
				}
			} );
		}
	}

	toCss( options = null ) {
		const result = {};
		result[ ElementStyleMediaRender.DEFAULT_STATE ] = this.byState[
			ElementStyleMediaRender.DEFAULT_STATE
		]
			? this.byState[ ElementStyleMediaRender.DEFAULT_STATE ].toCss(
					options
			  )
			: {};

		LodashBasic.each( this.byState, ( stateStyle, stateName ) => {
			if ( stateName !== ElementStyleMediaRender.DEFAULT_STATE ) {
				const stateCss = stateStyle.toCss( options );
				if ( stateCss ) {
					result[ stateName ] = differenceObj(
						stateCss,
						result[ ElementStyleMediaRender.DEFAULT_STATE ]
					);
				}
			}
		} );
		return result;
	}
}

class ElementStyleRender {
	constructor( name, style ) {
		this.name = name;
		this.byMedias = {};
		const orderedMedias = LodashBasic.uniq( [
			'desktop',
			...Object.keys( style || {} ),
		] );
		let desktopMediaRender = null;
		orderedMedias.forEach( ( mediaName ) => {
			const mediaStyle = style?.[ mediaName ];
			if ( mediaStyle ) {
				this.byMedias[ mediaName ] = new ElementStyleMediaRender(
					mediaName,
					mediaStyle,
					desktopMediaRender
				);
				if ( mediaName === 'desktop' ) {
					desktopMediaRender = this.byMedias[ mediaName ];
				}
			}
		} );
	}

	toCss( options = null ) {
		const result = {};
		LodashBasic.each( this.byMedias, ( mediaStyle, mediaName ) => {
			result[ mediaName ] = mediaStyle.toCss( options );
			// only what differs from desktop goes in the device sheet ( the desktop rules apply there too )
			if ( mediaName !== 'desktop' && result.desktop ) {
				result[ mediaName ] = LodashBasic.mapValues(
					result[ mediaName ],
					( stateCss, stateName ) =>
						differenceObj(
							stateCss,
							result.desktop[ stateName ] || {}
						)
				);
			}
		} );
		return result;
	}
}

class AncestorStyleRender {
	constructor( name, style ) {
		this.name = name;
		this.elementsByName = {};
		LodashBasic.each( style, ( elementStyle, elementName ) => {
			this.elementsByName[ elementName ] = new ElementStyleRender(
				elementName,
				elementStyle
			);
		} );
	}

	toCss( options ) {
		const result = {};
		const allowedElements = options.allowedElements;

		LodashBasic.each( allowedElements, ( elementName ) => {
			const elementStyle = LodashBasic.get(
				this.elementsByName,
				elementName,
				false
			);
			if ( elementStyle ) {
				result[ elementName ] = elementStyle.toCss(
					LodashBasic.merge( {}, options, {
						styledElement: elementName,
					} )
				);
			}
		} );
		return result;
	}
}

class AncestorsStyleContext {
	constructor( model = {}, allowedElements = [], htmlSupport = true ) {
		this.model = model;
		this.allowedElements = allowedElements;
		this.htmlSupport = htmlSupport;
	}
}

// PHP's LodashBasic::mergeSkipSeqArray as a lodash customizer: a list (a background's layers) the later one's whole,
// an empty one leaving the earlier's; objects merged key by key
const mergeSkipSeqArray = ( dest, src ) => {
	if ( ! Array.isArray( src ) ) {
		return undefined;
	}
	return ! src.length && Array.isArray( dest )
		? dest
		: LodashBasic.cloneDeep( src );
};

// the block's own normal style under an ancestor's normal one, each element the ancestor styles and each device. Only
// the normal one: the block's other states come merged with its normal style (the editor's merged data), and under the
// ancestor's states they would bring that back over the ancestor's (its sticky padding lost on a group's hover)
const withOwnNormal = ( own, ancestor ) => {
	const merged = LodashBasic.cloneDeep( ancestor );
	LodashBasic.each( merged, ( byMedia, element ) => {
		LodashBasic.each( byMedia, ( byState, media ) => {
			const base = own?.[ element ]?.[ media ]?.normal;
			if ( ! byState || LodashBasic.isEmpty( base ) ) {
				return;
			}
			byState.normal = LodashBasic.mergeWith(
				{},
				LodashBasic.cloneDeep( base ),
				byState.normal || {},
				mergeSkipSeqArray
			);
		} );
	} );
	return merged;
};

// an ancestor's normal style written as what it changes of the block's own, each element and device (PHP's
// LodashBasic::diff); its other states are written as their changes of its normal style already
const ownNormalLeftOut = ( css, own ) => {
	LodashBasic.each( css, ( byMedia, element ) => {
		LodashBasic.each( byMedia, ( byState, media ) => {
			const base = own?.[ element ]?.[ media ]?.normal;
			if ( byState?.normal && base ) {
				byState.normal = differenceObj( byState.normal, base );
			}
		} );
	} );
	return css;
};

class AncestorsStyleRender {
	constructor( style, context = {} ) {
		this.ancestorsByName = {};
		this.context = context;
		const ancestor = LodashBasic.get( style, 'ancestor', [] );
		const ancestors = LodashBasic.merge(
			{ default: LodashBasic.omit( style, 'ancestor' ) },
			ancestor
		);
		const orderedAncestors = LodashBasic.uniq(
			[ 'default' ].concat( LodashBasic.keys( ancestors ) )
		);
		let defaultNormalized = null;
		LodashBasic.each( orderedAncestors, ( ancestorName ) => {
			const ancestorStyle = ancestors[ ancestorName ];
			let normalized = Utils.normalizeStyle( ancestorStyle, {
				allowedElements: context.allowedElements,
			} );

			// an ancestor's style (a sticky navigation's) over the block's own, as PHP's AncestorsStyleRender draws it on
			// the page: its normal style merged over the block's, a list it holds (a background's layers) its whole,
			// then written as what it changes (toCss). Drawn alone, the sticky's layers came without their type (the
			// background's, in the normal style: the layers' list is all the panel writes there) and drew nothing — a
			// layer deleted on the sticky navigation stayed on the canvas, one added there never showed.
			// The merge was here without the diff until 2021 ("seems to break the sticky navigation merge": the whole
			// normal style written again under the sticky's selector, which outranks the normal one's tablet and phone
			// rules)
			if ( ancestorName === 'default' ) {
				defaultNormalized = normalized;
			} else if ( defaultNormalized ) {
				normalized = withOwnNormal( defaultNormalized, normalized );
			}

			this.ancestorsByName[ ancestorName ] = new AncestorStyleRender(
				ancestorName,
				normalized
			);
		} );
	}

	toCss( composeSelector = null ) {
		const result = {};

		// the block's own first: an ancestor's normal style is written as what it changes of it
		const own = this.ancestorsByName.default;
		if ( own ) {
			result.default = own.toCss( LodashBasic.merge( {}, this.context ) );
		}
		LodashBasic.each(
			this.ancestorsByName,
			( ancestorStyle, ancestorName ) => {
				if ( ancestorName === 'default' ) {
					return;
				}
				const css = ancestorStyle.toCss(
					LodashBasic.merge( {}, this.context )
				);
				result[ ancestorName ] = result.default
					? ownNormalLeftOut( css, result.default )
					: css;
			}
		);

		let mapped = {};
		LodashBasic.each( result, ( ancestorStyle, ancestorName ) => {
			LodashBasic.each(
				ancestorStyle,
				( elementStyleByMedia, elementName ) => {
					LodashBasic.each(
						elementStyleByMedia,
						( elementMediaStyle, media ) => {
							LodashBasic.each(
								elementMediaStyle,
								( elementStateStyle, elementStateName ) => {
									if (
										! LodashBasic.isEmpty(
											elementStateStyle
										)
									) {
										const selectors = composeSelector(
											ancestorName,
											elementName,
											elementStateName
										);

										elementStateStyle =
											addAtBodyStyleToAncestorStyle( {
												elementStateStyle,
												selectors,
												media,
												mapped,
											} );

										const value = LodashBasic.set(
											{},
											LodashBasic.concat(
												[ media ],
												selectors
											),
											elementStateStyle
										);

										mapped = LodashBasic.merge(
											mapped,
											value
										);
									}
								}
							);
						}
					);
				}
			);
		} );
		return mapped;
	}
}

//Used to move style by using @body in selectors
const addAtBodyStyleToAncestorStyle = ( {
	elementStateStyle,
	selectors,
	media,
	mapped,
} ) => {
	const stateCloned = false;
	LodashBasic.each( elementStateStyle, ( elementStyle, elementSelector ) => {
		//@body is the syntax to have selector go outside the block selector.
		const bodySelector = '@body';
		if ( elementSelector.includes( bodySelector ) ) {
			const outsideSelector = 'body .block-editor-block-list__layout';
			const newInsideSelector = elementSelector.replaceAll(
				bodySelector,
				''
			);
			if ( ! stateCloned ) {
				elementStateStyle = window.structuredClone( elementStateStyle );
			}
			LodashBasic.unset( elementStateStyle, elementSelector );
			const newSelectors = window.structuredClone( selectors );
			//add the outside selector captured with @@selector@@ at the first position
			//and remove the global selector
			newSelectors[ 0 ] = outsideSelector;

			const value = LodashBasic.set(
				{},
				LodashBasic.concat( [ media ], newSelectors, [
					newInsideSelector,
				] ),
				elementStyle
			);
			mapped = LodashBasic.merge( mapped, value );
		}
	} );
	return elementStateStyle;
};

class BasicPropsConfig {
	constructor( props ) {
		LodashBasic.extend( this, props );
	}
}

class StateConfig extends BasicPropsConfig {
	constructor( props ) {
		const defaultProps = { selector: false, stateRedirectElement: false };
		super( { ...defaultProps, ...props } );
	}
}

class ElementConfig extends BasicPropsConfig {
	static STATE_KEY = '{{state}}';

	constructor( props ) {
		super( {
			...{
				usePrefix: true,
				useParentPrefix: false,
				useWrapperPrefix: false,
				selector: false,
				ancestor: false,
				statesConfig: {},
				statesById: {},
				selectorPrepend: false,
				prefixWithTag: false,
			},
			...props,
		} );
	}

	getSelector( state = null ) {
		let elementSelector;
		if ( this.isSelectorPerState() ) {
			const defaultSelector = LodashBasic.get( this.selector, 'default' );
			elementSelector = LodashBasic.get(
				this.selector,
				state,
				defaultSelector
			);
			elementSelector = LodashBasic.replace(
				elementSelector,
				ElementConfig.STATE_KEY,
				this.getStateConfig( state )?.selector
			);
		} else {
			elementSelector = this.selector;
		}
		return elementSelector;
	}

	isSelectorPerState() {
		return LodashBasic.isObjectLike( this.selector );
	}

	getStateConfig( state ) {
		const props = LodashBasic.merge(
			{},
			this.statesById[ state ],
			LodashBasic.get( this.statesConfig, 'default', {} ),
			LodashBasic.get( this.statesConfig, state, {} )
		);
		return new StateConfig( props );
	}

	shouldPrependAncestor( ancestor ) {
		return this.ancestor !== ancestor;
	}

	shouldAppendStateSelector() {
		if ( this.isSelectorPerState() ) {
			return false;
		}
		if (
			LodashBasic.isString( this.selector ) &&
			this.selector.search( ElementConfig.STATE_KEY ) !== -1
		) {
			return false;
		}
		return true;
	}
}

class StyleRender {
	static prefixSelectorsByType = {
		shared: '#kubio',
		local: '#kubio',
		dynamic: 'body',

		//the  general settings selector was to strong reduced the global selector, because all general settings eithar
		//have the [data-kubio] prefix or uses classes from kubio like h-y-container.
		global: '.block-editor-block-list__layout',
	};

	constructor( options ) {
		this.model = {};
		this.wrapperElement = null;
		this.parser = StyleParser.getInstance();
		this.statesById = statesById;
		this.prefixParents = [];
		this.htmlSupport = true;
		this.baseClass = '';
		this.styledElementsByName = {};
		this.styledElementsEnum = {};
		this.useParentPrefix = false;

		this.loadOptions( options );

		this.allowedElements = LodashBasic.concat(
			[ 'default' ],
			Object.keys( this.styledElementsByName ),
			Object.values( this.styledElementsEnum )
		);
		this.statesByElement = this.getStatesByElement();
	}

	static renderJssToCss( jss, inheritedSelector = '' ) {
		let result = '';
		const nested = {};
		const properties = [];

		LodashBasic.each( jss, ( value, key ) => {
			if ( LodashBasic.isString( value ) ) {
				properties.push(
					// a vendor-prefixed property written as CSS (`-webkit-background-clip`) keeps its leading dash
					[
						/^-[a-z]+-/.test( key )
							? key
							: LodashBasic.kebabCase( key ),
						value,
					].join( ':' )
				);
			} else {
				nested[ key ] = value;
			}
		} );

		if ( properties.length ) {
			result +=
				inheritedSelector + '{\n' + properties.join( ';' ) + '\n}\n';
		}

		LodashBasic.each( nested, ( value, nestedSelector ) => {
			const newSelector = StyleRender.composeSelectors(
				inheritedSelector,
				nestedSelector
			);
			result += StyleRender.renderJssToCss( value, newSelector );
		} );

		return result;
	}

	static composeSelectors( inheritedSelectorStr, nestedSelector ) {
		const selectorParts = [];
		const selectors = nestedSelector.split( ',' );
		const inheritedSelectors = inheritedSelectorStr.split( ',' );

		LodashBasic.each( inheritedSelectors, ( inheritedSelector ) => {
			inheritedSelector = inheritedSelector.trim();

			LodashBasic.each( selectors, ( selector ) => {
				selector = selector.trim();
				const isCompounded = selector.search( '&' ) !== -1;

				if ( isCompounded ) {
					const compoundedSelector = selector.replace(
						/&/gi,
						inheritedSelector.trim()
					);
					selectorParts.push( compoundedSelector );
				} else {
					selectorParts.push(
						LodashBasic.compact( [
							inheritedSelector,
							selector.trim(),
						] ).join( ' ' )
					);
				}
			} );
		} );

		return selectorParts.join( ',' );
	}

	static normalizeDynamicStyle( dynamicStyleByElements ) {
		const converted = {};
		LodashBasic.each(
			dynamicStyleByElements,
			( styleByMedia, elementName ) => {
				let newStyle = { media: {} };
				if ( styleByMedia.desktop ) {
					newStyle = styleByMedia.desktop;
				}
				LodashBasic.each( styleByMedia, ( style, media ) => {
					if ( media !== 'desktop' ) {
						LodashBasic.set( newStyle, [ 'media', media ], style );
					}
				} );

				LodashBasic.set(
					converted,
					[ 'descendants', elementName ],
					newStyle
				);
			}
		);
		return converted;
	}

	loadOptions( options ) {
		LodashBasic.each( options, ( value, name ) => {
			this[ name ] = value;
		} );
	}

	getStatesByElement() {
		const statesByElement = {};
		LodashBasic.each( this.styledElementsByName, ( item, name ) => {
			statesByElement[ name ] = LodashBasic.get(
				item,
				[ 'supports', Config.statesKey ],
				[ 'normal', 'hover' ]
			);
		} );
		return statesByElement;
	}

	exportDynamicStyle( style = null ) {
		return this.convertStyleToCss(
			StyleRender.normalizeDynamicStyle( style ),
			{
				styledElementsByName: this.styledElementsByName,
				styleType: 'dynamic',
			}
		);
	}

	export( dynamicStyle = null ) {
		const style = this.model.style;
		const css = {};

		LodashBasic.each( style, ( styleValue, styleType ) => {
			if ( styleValue ) {
				css[ styleType ] = this.convertStyleToCss( styleValue, {
					styledElementsByName: this.styledElementsByName,
					styleType,
				} );
			}
		} );

		if ( dynamicStyle ) {
			css.dynamic = this.exportDynamicStyle( dynamicStyle );
		}

		return css;
	}

	convertStyleToCss( style, settings ) {
		const styleType = LodashBasic.get( settings, 'styleType', 'shared' );
		const rootPrefix = LodashBasic.get(
			settings,
			'prefix',
			StyleRender.prefixSelectorsByType[ styleType ]
		);

		const allowedElements = this.getStyledElementsNames();

		const ancestorsStyle = new AncestorsStyleRender(
			style,
			new AncestorsStyleContext(
				this.model,
				allowedElements,
				this.htmlSupport
			)
		);

		const composeSelectorWithPrefix = ( ancestor, element, state ) => {
			const withGlobalPrefix = LodashBasic.get( settings, [
				'styledElementsByName',
				element,
				`withGlobalPrefix`,
			] );
			let prefix = rootPrefix;
			if ( withGlobalPrefix ) {
				prefix = `#kubio ${ rootPrefix }`;
			}
			return this.composeSelector(
				prefix,
				styleType,
				ancestor,
				element,
				state
			);
		};

		const jssByMedia = ancestorsStyle.toCss( composeSelectorWithPrefix );

		return jssByMedia;
	}

	getStyledElementsNames() {
		return LodashBasic.concat(
			[],
			Object.keys( this.styledElementsByName )
		);
	}

	composeSelector( rootPrefix, styleType, ancestor, element, state ) {
		const elementConfig = this.getElementData( element );
		let selectors = [];

		if ( elementConfig.usePrefix ) {
			selectors.push( rootPrefix );
		}

		if ( this.useParentPrefix ) {
			selectors = selectors.concat( this.prefixParents );
		}

		const ancestorSelector =
			ancestor === 'default' ? '' : this.ancestorToSelector( ancestor );

		const shouldPrependAncestor =
			elementConfig.shouldPrependAncestor( ancestor );

		if ( ancestorSelector && shouldPrependAncestor ) {
			selectors.push( ancestorSelector );
		}

		const isWrapperElement = this.wrapperElement === element;

		const shouldPrefixWithWrapperSelector =
			this.wrapperElement &&
			( elementConfig.selector || elementConfig.useWrapperPrefix ) &&
			elementConfig.usePrefix &&
			! isWrapperElement;

		if ( shouldPrefixWithWrapperSelector ) {
			selectors.push(
				this.composeElementSelector(
					styleType,
					ancestor,
					this.wrapperElement
				)
			);
		}

		const stateConfig = elementConfig.getStateConfig( state );

		if ( stateConfig.stateRedirectElement ) {
			const stateElementSelector = this.composeElementSelector(
				styleType,
				ancestor,
				stateConfig.stateRedirectElement,
				state
			);
			selectors.push( stateElementSelector );

			if ( elementConfig.shouldAppendStateSelector() ) {
				selectors.push( '&' + stateConfig.selector );
			}
		}

		let mainSelector = this.composeElementSelector(
			styleType,
			ancestor,
			element,
			state
		);

		if ( ancestorSelector && ! shouldPrependAncestor ) {
			// selectors.push('&' + ancestorSelector);
			mainSelector = ancestorSelector + mainSelector;
		}

		selectors.push( mainSelector );

		if (
			elementConfig.shouldAppendStateSelector() &&
			! stateConfig.stateRedirectElement &&
			stateConfig.selector
		) {
			selectors.push( '&' + stateConfig.selector );
		}

		return selectors;
	}

	getElementData( elementName ) {
		const source = this.styledElementsByName[ elementName ] || {};
		let elementConfig;
		try {
			elementConfig = window.structuredClone( source );
		} catch ( e ) {
			// structuredClone can't copy functions: on the main thread ( the per-element Additional CSS ) the config
			// still holds them ( the link element's typography getDynamicProps ), the worker only gets plain data
			elementConfig = LodashBasic.cloneDeep( source );
		}
		return new ElementConfig( {
			statesById: this.statesById,
			...elementConfig,
		} );
	}

	composeElementSelector( styleType, ancestor, element, state = null ) {
		const elementConfig = this.getElementData( element );
		let elementSelector = elementConfig.getSelector( state );
		const isMainElement = this.wrapperElement === element;
		if (
			elementSelector === false ||
			( isMainElement && elementSelector )
		) {
			let prefixTag =
				elementConfig.prefixWithTag === true
					? elementConfig.props.tag
					: elementConfig.prefixWithTag;

			if (
				elementConfig.prefixWithTag === true &&
				elementConfig.props.htmlTag
			) {
				prefixTag = elementConfig.props.htmlTag;
			}

			let composedSelector = this.componentInstanceClass(
				element,
				styleType,
				true,
				elementConfig.prefixWithTag ? prefixTag : false
			);

			if ( elementSelector ) {
				if ( elementConfig.selectorPrepend ) {
					composedSelector = StyleRender.composeSelectors(
						elementSelector,
						'&' + composedSelector
					);
				} else {
					composedSelector = StyleRender.composeSelectors(
						composedSelector,
						elementSelector
					);
				}
			}
			elementSelector = composedSelector;
		}
		return elementSelector;
	}

	componentInstanceClass( name, type, asSelector = false, tag = false ) {
		let id = this.model.styleRef;
		switch ( type ) {
			case 'local':
				id = this.componentLocalInstanceId( type );
				break;
		}
		const tagPrefix = tag ? tag : '';
		const className = 'style-' + id + ( name ? '-' + name : '' );
		return asSelector ? tagPrefix + '.' + className : className;
	}

	componentLocalInstanceId( type ) {
		return type + '-' + this.model.id;
	}

	/**
	 * The block's own CSS (`kubio.css`: element → rules), each element's rules inside the selector Kubio's own rules for
	 * it use, with this instance's class (`style-local-<id>-<element>`): as specific as them and printed after them, so it
	 * wins; nested `&…` and `@media` reach this instance only. What can't be printed is left out. Twin of
	 * StyleRender::customCss in PHP.
	 *
	 * @param {Object<string, string>} cssByElement
	 * @return {string[]} rules
	 */
	customCss( cssByElement ) {
		const rules = [];
		if ( ! cssByElement || typeof cssByElement !== 'object' ) {
			return rules;
		}
		const elements = this.getStyledElementsNames();
		LodashBasic.each( cssByElement, ( value, element ) => {
			const css = cleanCustomCss( value );
			if ( ! css || ! elements.includes( element ) ) {
				return;
			}
			const selector = this.composeSelector(
				StyleRender.prefixSelectorsByType.local,
				'local',
				'default',
				element,
				'normal'
			).reduce(
				( carry, part ) => StyleRender.composeSelectors( carry, part ),
				''
			);
			rules.push( `${ selector }{${ css }}` );
		} );
		return rules;
	}

	ancestorToSelector( name ) {
		return LodashBasic.get( types.ancestors, [ name, 'selector' ], '' );
	}
}

export { StyleRender };
