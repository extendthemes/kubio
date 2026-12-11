import { BaseControl } from '@wordpress/components';

// a small title over a group of controls, e.g. the "Email field" controls in a toolbar popover that shows several parts
// of a block
const ControlsGroupTitle = ( { children, className = '' } ) => {
	const _className = [ 'kubio-controls-group-title', className ]
		.filter( ( item ) => item )
		.join( ' ' );
	return (
		<BaseControl>
			<div className={ _className }>{ children }</div>
		</BaseControl>
	);
};

export default ControlsGroupTitle;
