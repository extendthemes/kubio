import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { RichText } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { get, set } from 'lodash';
import metadata from './block.json';
import edit from './edit';
import { elementsByName } from './elements';
import { example } from './example';
import { getHeadingVariations } from './variations';

const settings = extendBlockMeta( metadata, {
	// translators: the Heading block title: a title element ( H1 to H6 ), not the page header
	title: __( 'Heading', 'kubio' ),
	keywords: [
		__( 'title', 'kubio' ),
		__( 'subtitle', 'kubio' ),
		__( 'headline', 'kubio' ),
	],
	icon: BlockIcons.Heading,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
			isGutentagQuickInsertDefault: true,
		},
		reusable: false,
		html: false,
	},
	edit,
	example,

	merge( attributes, attributesToMerge ) {
		return {
			content:
				( attributes.content || '' ) +
				( attributesToMerge.content || '' ),
		};
	},

	variations: getHeadingVariations(),

	save: ( { attributes } ) => (
		<RichText.Content value={ attributes.content } />
	),

	kubioTypographyPath: ( dataHelper ) => {
		const tagLevelProp = dataHelper.getProp( 'level', false, {
			media: 'desktop',
		} );

		return {
			nodeType: `h${ tagLevelProp || 2 }`,
		};
	},

	customStylePaste: ( { next, current } ) => {
		const level = get( current, 'props.level', 2 );
		if ( level ) {
			set( next, 'props.level', level );
		}

		return next;
	},
} );

export { metadata, settings };
