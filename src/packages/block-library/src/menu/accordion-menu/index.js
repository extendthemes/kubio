import { BlockIcons } from '@kubio/icons';
import menuItemsMixin from '../menu-items-block-json-partial.json';
import { edit, save } from './component';
import blockMetadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';

import { elementsByName } from './elements';
import { elementsGroups } from '../menu-items-elements';
import { variationsFilter } from './variations-filter';

const metadata = extendBlockMeta( blockMetadata, menuItemsMixin );

const settings = extendBlockMeta( metadata, {
	title: __( 'Accordion Menu', 'kubio' ),
	keywords: [ __( 'menu', 'kubio' ), __( 'accordion', 'kubio' ) ],
	icon: BlockIcons.AccordionMenu,
	apiVersion: 2,
	supports: {
		reusable: false,
		html: false,
		kubio: {
			elementsByName,
			elementsGroups,
		},
	},
	edit,
	save,
	variationsFilter,
} );

export { metadata, settings };
