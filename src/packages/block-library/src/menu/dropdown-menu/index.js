import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { variationsFilter } from './variations-filter';
import { edit, save } from './component';
import blockMetadata from './block.json';
import menuItemsMixin from '../menu-items-block-json-partial.json';
import { __ } from '@wordpress/i18n';
import { elementsByName } from './elements';
import { elementsGroups } from '../menu-items-elements';

const metadata = extendBlockMeta( blockMetadata, menuItemsMixin );

const settings = extendBlockMeta( metadata, {
	title: __( 'Dropdown Menu', 'kubio' ),
	keywords: [ __( 'menu', 'kubio' ), __( 'dropdown', 'kubio' ) ],
	icon: BlockIcons.DropdownMenu,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
			elementsGroups,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
	variationsFilter,
} );

export { metadata, settings };
