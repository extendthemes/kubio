import { extendBlockMeta } from '@kubio/colibri';
import columnMetadata from '../../../column/block.json';
import loopMetadata from './block.json';

import { __ } from '@wordpress/i18n';

const metadata = extendBlockMeta( columnMetadata, loopMetadata, {
	attributes: {
		label: {
			default: __( 'Default', 'kubio' ),
		},
	},
} );

export { metadata };
