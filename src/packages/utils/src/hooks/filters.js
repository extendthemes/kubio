import { addFilter, applyFilters } from '@wordpress/hooks';

const getCanShowProNotice = ( defaultValue, tab ) => {
	return applyFilters( 'kubio.canShowProNotice', defaultValue, tab );
};

addFilter( 'kubio.canShowProNotice', 'kubio', ( canShow, currentTab ) => {
	if ( canShow && currentTab === 'advanced' && ! getCanShowAdvanced() ) {
		return false;
	}
	return canShow;
} );

addFilter( 'kubio.blocksNeededForCompatiblity', 'kubio', ( blocks ) => {
	return window?.kubioUtilsData?.featuresVersion > 1 ? blocks : [];
} );

const getIsRequiredForCompatibility = () => {
	return ! ( window?.kubioUtilsData?.featuresVersion > 1 );
};

const getCanShowAdvanced = () => {
	return applyFilters( 'kubio.canShowAdvanced', 'kubio', true );
};

addFilter( 'kubio.canShowAdvanced', 'kubio', ( blocks ) => {
	return window?.kubioUtilsData?.advancedMode !== false;
} );

const blockIsFromPro = ( blockName ) => {
	const oldBlocksForCompatibility = applyFilters(
		'kubio.blocksNeededForCompatiblity',
		[
			'kubio/map',
			'kubio/tab',
			'kubio/tabitems',
			'kubio/tabitem',
			'kubio/tabnavigationitems',
			'kubio/tabnavigationitem',
			'kubio/accordion',
			'kubio/accordionitem',
		]
	);
	if ( oldBlocksForCompatibility.indexOf( blockName ) != -1 ) {
		return true;
	}
	return false;
};

export {
	blockIsFromPro,
	getCanShowAdvanced,
	getIsRequiredForCompatibility,
	getCanShowProNotice,
};
