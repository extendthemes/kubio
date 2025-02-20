import { select } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';

addFilter(
	'kubio.ai.generateSectionBlocks.afterBlockGenerated',
	'logo',
	( block, siteContext ) => {
		if ( block.name !== 'kubio/logo' ) {
			return block;
		}

		const siteSettings = select( 'core' ).getEditedEntityRecord(
			'root',
			'site'
		);
		const siteLogo =
			siteSettings?.site_logo ||
			siteSettings?.sitelogo ||
			_.get( siteContext, [ 'website_logo', 'id' ] );

		if ( siteLogo ) {
			_.set( block, 'attributes.kubio.props.layoutType', 'image' );
		}

		return block;
	}
);
