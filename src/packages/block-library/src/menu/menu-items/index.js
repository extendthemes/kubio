import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { AsyncModeProvider } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../blocks-list';
import metadata from './block.json';
import { edit as Component } from './component';
import { elementsByName } from './elements';
import './filters';
const Edit = ( props ) => {
	return (
		<AsyncModeProvider value={ true }>
			<Component { ...props } />
		</AsyncModeProvider>
	);
};

const settings = extendBlockMeta( metadata, {
	title: __( 'Menu Items', 'kubio' ),
	parent: [ NamesOfBlocks.DROPDOWN_MENU, NamesOfBlocks.ACCORDION_MENU ],
	icon: BlockIcons.MenuItem,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit: Edit,
} );

export { metadata, settings };
