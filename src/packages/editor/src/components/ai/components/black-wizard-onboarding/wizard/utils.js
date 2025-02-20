
const businessNamePlaceholder = '{sitename}';

const nodeHasScrollbarClass = 'kubio-has-scrollbar';
const getNodeHasScrollbar = ( node ) => {
	if ( ! node ) {
		return false;
	}
	return node.scrollHeight > node.clientHeight;
};

export { getNodeHasScrollbar, nodeHasScrollbarClass, businessNamePlaceholder };
