import { convertTemplateFormatToBlock } from '@kubio/core';
import { refreshBlockStyleRefs } from '@kubio/utils';

const transformTemplateToBlocks = ( template ) => {
	return convertTemplateFormatToBlock( [ template ] ).map( ( block ) => {
		return refreshBlockStyleRefs( block );
	} );
};

export { transformTemplateToBlocks };
