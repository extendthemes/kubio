//js code will run
const cloneNodeAndInsert = ( node, parentNode ) => {
	const nodeString = node.outerHTML;

	const range = document.createRange();
	const fragment = range.createContextualFragment( nodeString.trim() );
	parentNode.appendChild( fragment );
};

export { cloneNodeAndInsert };
