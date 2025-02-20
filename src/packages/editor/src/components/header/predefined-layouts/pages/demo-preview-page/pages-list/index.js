import { PageListItem } from './page-list-item';

import { memo } from '@wordpress/element';
import { ScreenshotList } from '../../../common/screenshot-list';

const PagesList = memo( ( { list, value, onSelect } ) => {
	return (
		<ScreenshotList list={ list }>
			{ ( item ) => (
				<PageListItem
					key={ item.slug }
					value={ item }
					selected={ value }
					onSelect={ onSelect }
				/>
			) }
		</ScreenshotList>
	);
} );

export { PagesList };
