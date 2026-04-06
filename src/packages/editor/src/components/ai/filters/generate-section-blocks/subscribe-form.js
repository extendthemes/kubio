import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';
import { getCanInstallSubscribeForm } from '@kubio/utils';
addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'contact-form',
	( block ) => {
		if ( block.name !== 'kubio/subscribe-form' ) {
			return block;
		}
		//if the user says he does not want the contact form we don't auto install it
		if ( getCanInstallSubscribeForm() ) {
			_.set(
				block,
				'attributes.kubio.props.autoSelectFormAtMount',
				true
			);
		}
		return block;
	}
);
