import _ from 'lodash';
import { hasBlockSupport } from '@wordpress/blocks';
import { isValidElement } from '@wordpress/element';

// React elements ( icons, variation icons ) are taken as they are: merge copied them like plain objects, and React
// warned about keys in the copies ( "Each child in a list should have a unique key prop", in ForwardRef(SVG) )
const keepElements = ( objValue, srcValue ) =>
	isValidElement( srcValue ) ? srcValue : undefined;

const extendBlockMeta = ( metadata, settings ) => {
	let mergedData = _.mergeWith(
		metadata,
		settings,
		{
			supports: {
				anchor: true,
				customClassName: true,
			},
		},
		keepElements
	);

	mergedData = addAnchorAttribute( mergedData );

	return mergedData;
};

function addAnchorAttribute( settings ) {
	if ( _.has( settings.attributes, [ 'anchor', 'type' ] ) ) {
		return settings;
	}

	const anchorAttribute = {
		type: 'string',
	};
	if ( hasBlockSupport( settings, 'anchor' ) ) {
		settings.attributes = {
			...settings.attributes,
			anchor: anchorAttribute,
		};
	}

	return settings;
}

export { extendBlockMeta };
