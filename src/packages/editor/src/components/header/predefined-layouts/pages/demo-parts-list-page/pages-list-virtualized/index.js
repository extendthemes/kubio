import { PagesListItem } from './pages-list-item';
import { VirtualGrid } from '../../../common';
import { memo } from '@wordpress/element';

const PagesList = memo( ( { list, onSelect } ) => {
	return (
		<VirtualGrid
			list={ list }
			onSelect={ onSelect }
			ListItemComponent={ PagesListItem }
		/>
	);
} );

export { PagesList };
