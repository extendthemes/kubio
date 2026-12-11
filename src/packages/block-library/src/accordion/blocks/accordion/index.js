import edit from './edit';
import save from './save';
import { elementsByName } from './elements';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Accordion', 'kubio' ),
	keywords: [ __( 'accordion', 'kubio' ) ],
	icon: BlockIcons.Accordion,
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
	variationsFilter,
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings };
