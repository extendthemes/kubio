import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
//import { variationsFilter } from './variations-filter';

const settings = extendBlockMeta(metadata, {
	title: __('Language selector', 'kubio'),
	keywords: [__('icon', 'kubio'), __('symbol', 'kubio')],
	icon: BlockIcons.Icon,
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
			isGutentagQuickInsertDefault: true,
		},
		reusable: false,
		html: false,
	},
	edit,
	//variationsFilter,
});

export { metadata, settings };
