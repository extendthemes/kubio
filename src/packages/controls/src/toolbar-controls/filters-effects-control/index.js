import { StylesEnum } from '@kubio/style-manager';
import { getBlockType } from '@wordpress/blocks';
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { filter } from '@wordpress/icons';
import { EffectsControl } from '../../style-controls/effects';
import { ToolbarPopover } from '../toolbar-popover';
import { ToolbarRegion } from '../toolbar-regions';

/**
 * The element of a block that has the Filters and effects group ( its Advanced panel ), e.g. the column's inner, the
 * image's image, with its `effects` filter ( the params the Advanced panel passes the control ); none for a block
 * without it.
 *
 * Only an element the Advanced panel shows: a labelled, not internal one ( its element picker ), or the block's default
 * element ( the one it opens on ). The internal wrappers ( the button's / link's outer, the navigation's outer ) get
 * the group from StylesPresetsEnum.ALL, but the Advanced panel never shows them: the toolbar offered it on those
 * blocks too.
 *
 * @param {string} name the block name
 * @return {{name: string, filters: Object}|undefined} the element
 */
const useEffectsElement = ( name ) =>
	useMemo( () => {
		const elements = getBlockType( name )?.supports?.kubio?.elementsByName;
		if ( ! elements ) {
			return undefined;
		}
		const keys = Object.keys( elements );
		// as getBlockDefaultElement ( @kubio/core )
		const defaultElement =
			keys.find( ( key ) => elements[ key ]?.default ) || keys[ 0 ];
		const element = keys.find(
			( key ) =>
				( elements[ key ]?.supports?.styles || [] ).includes(
					StylesEnum.EFFECTS
				) &&
				( key === defaultElement ||
					( ! elements[ key ].internal && !! elements[ key ].label ) )
		);
		if ( ! element ) {
			return undefined;
		}
		return {
			name: element,
			filters:
				elements[ element ].supports?.filters?.[ StylesEnum.EFFECTS ],
		};
	}, [ name ] );

/**
 * "Filters and effects" in the styling region of every block whose element has the group: the glass, the filters and
 * the fade, the same controls as the Advanced panel ( added by the toolbar factory, no block adds it itself ).
 *
 * @param {Object} props
 * @param {string} props.name       the block name
 * @param {Object} props.dataHelper the block's data helper
 */
// the toolbar's Filters and effects button: the PRO build's
let ToolbarFiltersEffectsControl = () => null;

export { ToolbarFiltersEffectsControl };
