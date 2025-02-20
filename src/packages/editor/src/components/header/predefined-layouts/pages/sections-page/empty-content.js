import { memo, useMemo, useState } from '@wordpress/element';
import { modalPagesValues, useModalPages } from '../../pages';
import { __ } from '@wordpress/i18n';
import {
	noElementsUrl,
	noElementsInFavoriteTabUrl,
} from '../../modal-layout/empty-content';
import { KubioSectionsTags } from '@kubio/utils';
import { useSectionPageContext } from './sections-page-wrapper';

const EmptyContent = memo( ( { children } ) => {
	const { activePage } = useModalPages();
	const { activeTag, setActiveTag } = useSectionPageContext();
	const imgUrl = useMemo( () => {
		if ( activePage === modalPagesValues.favorites ) {
			return noElementsInFavoriteTabUrl;
		}

		return noElementsUrl;
	}, [ activePage ] );
	return (
		<div className="kubio-predefined-layouts__modal-layout__list--empty-content">
			<KubioSectionsTags
				activeTag={ activeTag }
				setActiveTag={ setActiveTag }
			/>
			{ /*  eslint-disable-next-line jsx-a11y/alt-text */ }
			<img src={ imgUrl } />
			{ __( 'No Section Found', 'kubio' ) }
		</div>
	);
} );

export { EmptyContent };
