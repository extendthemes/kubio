import { addFilter, applyFilters } from '@wordpress/hooks';

addFilter( 'kubio.canShowTab', 'kubio', ( canShow, currentTab ) => {
	const canShowAdvanced = applyFilters(
		'kubio.canShowAdvanced',
		'kubio',
		true
	);
	if ( canShow && currentTab === 'advanced' && ! canShowAdvanced ) {
		return false;
	}
	return canShow;
} );

addFilter( 'kubio.blocksNeededForCompatiblity', 'kubio', ( blocks ) => {
	return window?.kubioUtilsData?.featuresVersion > 1 ? blocks : [];
} );

addFilter( 'kubio.canShowAdvanced', 'kubio', ( blocks ) => {
	return window?.kubioUtilsData?.advancedMode !== false;
} );

const getIsRequiredForCompatibility = () => {
	return ! ( window?.kubioUtilsData?.featuresVersion > 1 );
};

const getCanShowAdvanced = () => {
	return applyFilters( 'kubio.canShowAdvanced', 'kubio', true );
};

const getCanShowTab = ( defaultValue, tab ) => {
	return applyFilters( 'kubio.canShowTab', defaultValue, tab );
};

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
	getCanShowTab,
};
