import { parse } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';
import { store as blockEditorStore } from '@wordpress/block-editor';

export const useImportHomepage = () => {
	const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );
	const [ postContentId, setPostContentId ] = useState( false );
	const { stylesheet, template, isKubioTheme, kubioThemeAssetsUrlBase } =
		useSelect( ( select ) => {
			const currentTheme = select( 'core' )?.getCurrentTheme();
			const settings = select( blockEditorStore )?.getSettings();

			return {
				stylesheet: currentTheme?.stylesheet,
				template: currentTheme?.template,

				kubioThemeAssetsUrlBase: settings?.kubioThemeAssetsUrlBase,
				isKubioTheme: settings?.isKubioTheme,
			};
		} );

	const importHomepageContent = useCallback( async () => {
		if ( isKubioTheme ) {
			const url = addQueryArgs(
				`https://themes.kubiobuilder.com/${ stylesheet }__${ template }__only-front.data`,
				{
					json: 'true',
				}
			);

			const response = await window.fetch( url ).then( ( res ) => {
				return res.json();
			} );

			const newTemplate = response?.pages[ 'front-page' ].replaceAll(
				'{{{kubio_asset_base_url}}}',
				kubioThemeAssetsUrlBase
			);
			const newBlocks = parse( newTemplate );
			replaceInnerBlocks( postContentId, newBlocks );
		}
	}, [
		isKubioTheme,
		kubioThemeAssetsUrlBase,
		postContentId,
		replaceInnerBlocks,
		stylesheet,
		template,
	] );

	const isEmptyPage = useSelect( ( select ) => {
		const { getClientIdsWithDescendants, getBlock, getBlocks } =
			select( 'core/block-editor' );

		const postContentClientId = getClientIdsWithDescendants().find(
			( clientId ) => getBlock( clientId )?.name === 'core/post-content'
		);

		if ( postContentClientId ) {
			setPostContentId( postContentClientId );
			return getBlocks( postContentClientId )?.length === 0;
		}

		return true;
	}, [] );
	return { isEmptyPage, postContentId, importHomepageContent };
};
