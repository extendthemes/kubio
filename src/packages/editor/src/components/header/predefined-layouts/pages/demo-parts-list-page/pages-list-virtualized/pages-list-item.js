import { memo, useMemo } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import { getDemoSiteBySlug } from '../../../store';

const PagesListItem = memo( ( { value = {}, onSelect } ) => {
	const { screenshot, isPro, label, slug, uniqueId, demoSiteSlug, id, type } =
		value;

	const packLabel = useMemo( () => {
		const demoSite = getDemoSiteBySlug( demoSiteSlug );
		return `STARTER SITE: ${ demoSite?.label }`;
	}, [ demoSiteSlug ] );

	const favoriteProps = useMemo( () => {
		return {
			favoriteType: `demo-${ type }`,
			favoriteId: id,
		};
	}, [ type, id ] );
	return (
		<div
			className="kubio-predefined-layouts__demo-part-list-page__item"
			onClick={ () => {
				onSelect( value );
			} }
		>
			<ScreenshotPreview
				screenshot={ screenshot }
				label={ label }
				uniqueId={ uniqueId }
				isPro={ isPro }
				{ ...favoriteProps }
			/>
			<div
				className="kubio-predefined-layouts__demo-part-list-page__item__pack-label"
				onClick={ ( e ) => e.stopPropagation() }
			>
				{ packLabel }
			</div>
		</div>
	);
} );

export { PagesListItem };
