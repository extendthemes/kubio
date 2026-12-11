import edit from './edit';
import save from './save';
import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Widget area', 'kubio' ),
	description: __(
		'The widget area block allows you to add blog widgets to anywhere you want on a page or post.',
		'kubio'
	),
	keywords: [ __( 'widget', 'kubio' ), __( 'area', 'kubio' ) ],
	icon: BlockIcons.WidgetArea,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
} );

export { metadata, settings };
