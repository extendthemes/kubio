import { memo, useMemo, useState } from '@wordpress/element';
import { modalPagesValues, useModalPages } from '../pages';
import { __ } from '@wordpress/i18n';

const noElementsUrl =
	'https://s3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com/assets/predesigned-layouts/no+elements+found.png';
const noElementsInFavoriteTabUrl =
	'https://s3.us-west-2.amazonaws.com/static-assets.kubiobuilder.com/assets/predesigned-layouts/no+elements+found+favorites.png';

const awsUrls = [ noElementsUrl, noElementsInFavoriteTabUrl ];

//preload the no elements url. It should not an impact to the editor loading as the images have under 1kb in size each
awsUrls.forEach( ( url ) => {
	const img = new Image();
	img.src = url;
} );

const EmptyContent = memo( ( { children } ) => {
	const { activePage } = useModalPages();
	const content = children ? children : __( 'NO ELEMENTS FOUND', 'kubio' );

	const imgUrl = useMemo( () => {
		if ( activePage === modalPagesValues.favorites ) {
			return noElementsInFavoriteTabUrl;
		}

		return noElementsUrl;
	}, [ activePage ] );
	return (
		<div className="kubio-predefined-layouts__modal-layout__list--empty-content">
			<img src={ imgUrl } />
			{ content }
		</div>
	);
} );

export { EmptyContent, noElementsUrl, noElementsInFavoriteTabUrl };
