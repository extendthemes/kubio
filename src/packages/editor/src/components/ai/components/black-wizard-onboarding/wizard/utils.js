import { applyFilters } from '@wordpress/hooks';

const businessNamePlaceholder = '{sitename}';
const getShouldReplacePlaceholderTextOnInsert = () => {
	return applyFilters(
		'kubio.backWizardOnboard.shouldReplacePlaceholderTextOnInsert',
		true
	);
};
const nodeHasScrollbarClass = 'kubio-has-scrollbar';
const getNodeHasScrollbar = ( node ) => {
	if ( ! node ) {
		return false;
	}
	return node.scrollHeight > node.clientHeight;
};

export {
	getNodeHasScrollbar,
	nodeHasScrollbarClass,
	businessNamePlaceholder,
	getShouldReplacePlaceholderTextOnInsert,
};
