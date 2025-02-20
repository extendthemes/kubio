import { memo } from '@wordpress/element';
import { FavoritesPage } from './favorites-page';
import { ActiveTabContextWrapper } from './use-active-tab';
import { FilterListByFavoritesWrapper } from '../../contexts';

const FavoritesPageWithContext = memo( ( props ) => {
	return (
		<ActiveTabContextWrapper>
			<FilterListByFavoritesWrapper>
				<FavoritesPage { ...props } />
			</FilterListByFavoritesWrapper>
		</ActiveTabContextWrapper>
	);
} );

export { FavoritesPageWithContext };
