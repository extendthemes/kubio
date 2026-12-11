import { MenuItem } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { isMarkedList, setRowAsList } from './index';

/**
 * The ⋮ menu item that marks a row as a list and its columns as the list's items ( or takes the marking away ), for the
 * list's Add item: in the row's menu and in a column's ( its row ).
 *
 * @param {Object} props
 * @param {string} props.rowId the row
 */
const ListToggleMenuItem = ( { rowId } ) => {
	const isList = useSelect(
		( select ) => isMarkedList( rowId, select( 'core/block-editor' ) ),
		[ rowId ]
	);
	if ( ! rowId ) {
		return null;
	}
	return (
		<MenuItem onClick={ () => setRowAsList( rowId, ! isList ) }>
			{ isList
				? __( 'Stop using columns as list items', 'kubio' )
				: __( 'Use columns as list items', 'kubio' ) }
		</MenuItem>
	);
};

export { ListToggleMenuItem };
