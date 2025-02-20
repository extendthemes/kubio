import { getBlockType } from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';
import { blockIsFromPro } from "@kubio/utils"



addFilter(
	'kubio.beforeInsertBlock',
	'kubio/pro/blocks',
	( item, hooks = {} ) => {
		const blockType = getBlockType( item?.name );

		item.isProOnFree = blockType.isPro;

		if (blockIsFromPro(item?.name)) {
			item.isProOnFree = true;
		}

		if ( item.isProOnFree ) {
			item.disabled = true;
			item.isDisabled = true;
		}

		return item;
	}
);
