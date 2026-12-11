import { memo, useMemo } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import { getDemoSiteBySlug } from '../../../store';

const PagesListItem = memo( ( { value = {}, onSelect } ) => {
	const { screenshot, isPro, label, uniqueId, demoSiteSlug, id, type } =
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
			onKeyDown={ ( event ) => {
				if ( event.key === 'Enter' || event.key === ' ' ) {
					event.preventDefault();
					onSelect( value );
				}
			} }
			role="button"
			tabIndex={ 0 }
		>
			<ScreenshotPreview
				screenshot={ screenshot }
				label={ label }
				uniqueId={ uniqueId }
				isPro={ isPro }
				{ ...favoriteProps }
			/>
			{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- only keeps the label clicks from selecting the item */ }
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
