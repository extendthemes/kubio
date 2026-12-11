import { Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { dragHandle, Icon } from '@wordpress/icons';

import { useSortable } from '@dnd-kit/sortable';

const DragHandle = ( { id } ) => {
	const { attributes, listeners } = useSortable( { id } );

	return (
		<Tooltip text={ __( 'Move', 'kubio' ) }>
			<div className={ 'd-flex' } { ...attributes } { ...listeners }>
				<Icon icon={ dragHandle } className={ 'draggable-item' } />
			</div>
		</Tooltip>
	);
};

export { DragHandle };
