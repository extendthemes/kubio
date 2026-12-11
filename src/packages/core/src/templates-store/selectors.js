/**
 * External dependencies
 */

import { get } from 'lodash';

export function getIsEditableTemplatePartArea( state, templatePart ) {
	return get(
		state,
		[ 'isEditableTemplatePartAreaById', templatePart ],
		false
	);
}
export function getTemplateData( state ) {
	return state.data || {};
}
