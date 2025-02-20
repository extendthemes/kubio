import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';

addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'contact-form',
	( block ) => {
		if ( block.name !== 'kubio/contact' ) {
			return block;
		}
		_.set( block, 'attributes.kubio.props.autoSelectFormAtMount', true );

		return block;
	}
);
