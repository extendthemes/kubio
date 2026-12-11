import styleGroups from './styles';
import { LodashBasic } from './core/lodash-basic';
import { toValueUnitString } from './utils';
import { omit } from 'lodash';

// the selection inside a text clipped to its background that has a shadow; StyleParser::CLIPPED_SELECTION_SELECTOR
// ( PHP )
const CLIPPED_SELECTION_SELECTOR = '&::selection, & ::selection';

class StyleParser {
	static instance;

	static getInstance() {
		if ( ! StyleParser.instance ) {
			StyleParser.instance = new StyleParser();
		}
		return StyleParser.instance;
	}

	constructor() {
		this.groups = {};
		for ( const name in styleGroups ) {
			const group = styleGroups[ name ];
			// console.error('add group => ', group.name, group.parser);
			this.addGroup( group.name, group.parser );
		}
	}

	evaluateString( value ) {
		return value;
	}

	addGroup( name, parserFct ) {
		this.groups[ name ] = ( value, options ) =>
			parserFct( value, { parser: this, options } );
	}

	evaluate( value ) {
		if ( LodashBasic.isString( value ) ) {
			return this.evaluateString( value );
		}

		LodashBasic.each( value, ( val, name ) => {
			value[ name ] = this.evaluate( val );
		} );

		return value;
	}

	transform( obj, options, skipNormal = false ) {
		if ( ! obj ) {
			return;
		}
		let css = {};

		obj = this.filterProps( obj );

		for ( const prop in obj ) {
			if ( this.groups[ prop ] ) {
				let newProps = LodashBasic.bind( this.groups[ prop ], this )(
					obj[ prop ],
					options
				);
				newProps = this.evaluate( newProps );
				css = LodashBasic.merge( css, newProps || {} );
			} else if ( prop.indexOf( '--' ) === 0 ) {
				css[ prop ] = toValueUnitString( obj[ prop ] );
			} else if ( ! skipNormal ) {
				css[ prop ] = this.evaluate( obj[ prop ] );
			}
		}
		return this.clippedTextShadow( css );
	}

	// a text shadow under letters clipped to their background ( background: background-clip text, the fill transparent )
	// shows through them, the letters being see-through. Drawn as a drop shadow of what the element paints instead ( the
	// letters ), after the filter functions already there; `none` there means no functions, not no shadow. Here because
	// only the whole style holds both the background and the shadow. Twin of clippedTextShadow ( StyleParser.php ).
	clippedTextShadow( css ) {
		if ( ! css.textShadow || css.backgroundClip !== 'text' ) {
			return css;
		}
		const shadow = String( css.textShadow ).replace( /\s+/g, ' ' ).trim();
		if ( shadow && shadow !== 'none' ) {
			const filter =
				css.filter && css.filter !== 'none'
					? String( css.filter ).trim()
					: '';
			css.filter = `${ filter } drop-shadow(${ shadow })`.trim();
			// a selection over those letters: the drop shadow is of all the element paints, the selection's box too — a
			// glow around it while the text was selected, in the editor above all. The selected letters
			// take the selection's colour instead, without a box. Twin of StyleParser.php
			css[ CLIPPED_SELECTION_SELECTOR ] = {
				backgroundColor: 'transparent',
				color: 'Highlight',
				'-webkit-text-fill-color': 'Highlight',
			};
		}
		delete css.textShadow;

		return css;
	}

	filterProps( obj ) {
		let toRemove = [];

		if ( Object.hasOwn( obj, 'size' ) ) {
			toRemove = toRemove.concat( [
				'width',
				'height',
				'minWidth',
				'minHeight',
			] );
		}

		return omit( obj, toRemove );
	}
}

export { StyleParser };
