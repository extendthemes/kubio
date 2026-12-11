import { Fill } from '@wordpress/components';

// we use 'unknown' as default name to make sure that if no name is provided, the item will be rendered outside the "More" dropdown
export const TextToolbarItem = ( { children, name = 'unknown' } ) => {
	let fillName = 'RichText.ToolbarControls';

	if ( name ) {
		fillName += `.${ name }`;
	}

	return <Fill name={ fillName }>{ children }</Fill>;
};
