import { __ } from '@wordpress/i18n';
import _ from 'lodash';

export const actionOptions = [
	{ label: __( 'Previous', 'kubio' ), value: 'prev' },
	{ label: __( 'Next', 'kubio' ), value: 'next' },
];

// the attributes for a new action: the action and its label as the button text ( the inspector select and the toolbar )
export const getActionAttributes = ( nextAction, currentText ) => {
	const newText = _.find( actionOptions, { value: nextAction } )?.label;

	return {
		action: nextAction,
		text: newText ? newText : currentText,
	};
};
