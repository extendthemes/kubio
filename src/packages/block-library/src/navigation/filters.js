import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../blocks-list';

addFilter(
	'kubio.section-ai-options.showSectionHoverControl',
	'block-library.navigation',
	( show, blockName ) => {
		// no section cog on the navigation or its top bar ( user, 2026-11-16 )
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
