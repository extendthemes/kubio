import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../blocks-list';

addFilter(
	'kubio.section-ai-options.showSectionHoverControl',
	'block-library.navigation',
	( show, blockName, activeMedia ) => {
		if ( blockName === NamesOfBlocks.NAVIGATION_TOP_BAR ) {
			return false;
		}

		//for the navigation block hide the cog on mobile and tablet
		if (
			blockName === NamesOfBlocks.NAVIGATION &&
			activeMedia !== 'desktop'
		) {
			return false;
		}

		return show;
	}
);

addFilter(
	'kubio.section-ai-options.showRegenerateButton',
	'block-library.navigation',
	( show, blockName ) => {
		if (
			[
				NamesOfBlocks.NAVIGATION,
				NamesOfBlocks.NAVIGATION_TOP_BAR,
			].includes( blockName )
		) {
			return false;
		}

		return show;
	}
);
