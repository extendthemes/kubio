import { addFilter } from '@wordpress/hooks';
import { get, set } from 'lodash';

addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'kubio-map',
	( block, siteContext ) => {
		if ( block.name !== 'kubio/map' ) {
			return block;
		}

		const address = get( siteContext, [ 'contact', 'address' ] );

		if ( address ) {
			set( block, 'attributes.address', address );
		}

		set( block, 'attributes.zoom.value', 15 );

		return block;
	}
);
