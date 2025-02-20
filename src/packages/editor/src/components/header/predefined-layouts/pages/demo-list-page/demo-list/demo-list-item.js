import { memo, useMemo } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import _ from 'lodash';

const DemoListItem = memo( ( { value = {}, onSelect } ) => {
	const { screenshot, isPro, label, slug, uniqueId, relatedDemoSite } = value;

	//when you are on free and you have a pro template related to it show the pro template screenshot in the list
	const actualScreenshot = useMemo( () => {
		let isFreeBuild = true;

		if ( ! isFreeBuild ) {
			return screenshot;
		}

		if ( isFreeBuild && ! isPro && relatedDemoSite ) {
			return relatedDemoSite?.screenshot;
		}

		return screenshot;
	}, [ uniqueId, isPro, screenshot, relatedDemoSite ] );

	const relatedSlug = _.get( relatedDemoSite, 'slug' );

	return (
		<ScreenshotPreview
			screenshot={ actualScreenshot }
			label={ label }
			isPack={ true }
			uniqueId={ uniqueId }
			isPro={ isPro }
			onClick={ () => {
				onSelect( value );
			} }
			favoriteType="demoSite"
			favoriteId={ slug }
			relatedFavoriteId={ relatedSlug }
		/>
	);
} );

export { DemoListItem };
