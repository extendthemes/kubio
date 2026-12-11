import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';

// runs when the pattern content is first used, the content is computed lazily
addFilter(
	'kubio.firebasePatterns.patternContent',
	'kubioMetadata',
	( content, pattern ) => {
		if ( ! content ) {
			return content;
		}

		const category = pattern.categories[ 0 ] || '';
		const attributes = content[ 1 ] || [];
		const kubioMetadataPath = 'kubioAI.meta';

		if ( ! _.get( attributes, kubioMetadataPath ) ) {
			_.set( attributes, kubioMetadataPath, {} );
		}

		//save the category of the preset
		_.set(
			attributes,
			`${ kubioMetadataPath }.category`,
			category.split( '/' )[ 1 ]
		);

		//save the cloud preset id
		_.set(
			attributes,
			`${ kubioMetadataPath }.cloudPresetId`,
			pattern.cloudPresetId
		);

		//cleanup old place where category was saved. Because multiple sections were saved with this
		_.unset( attributes, `kubio.props.aiData.category` );

		return content;
	}
);
