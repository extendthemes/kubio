import { addFilter } from '@wordpress/hooks';
import { withSaveBlockPreset } from './with-save-block-preset';

addFilter(
	'editor.BlockListBlock',
	'kubio.withSaveBlockPreset',
	withSaveBlockPreset,
	9999
);
