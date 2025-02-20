import { extendBlockMeta } from '@kubio/colibri';
import rowMetadata from '../../../row/block.json';
import loopMetadata from './block.json';

const metadata = extendBlockMeta( rowMetadata, loopMetadata, {
	// this attribute is added dynamicly only to keep the templates from the innerBlocks in editor
	attributes: {
		templates: {
			type: 'array',
			default: [],
		},
	},
} );

export { metadata };
