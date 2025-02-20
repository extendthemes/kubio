import { memo, useMemo } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import classnames from 'classnames';
import { getDemoSiteBySlug } from '../../../store';

const PageListItem = memo( ( { value = {}, onSelect, selected } ) => {
	const { screenshot, isPro, label, uniqueId, type, id } = value;
	const isSelected = uniqueId === selected?.uniqueId;

	const favoriteProps = useMemo( () => {
		return {
			favoriteType: `demo-${ type }`,
			favoriteId: id,
		};
	}, [ type, id ] );

	return (
		<div
			className={ classnames(
				'kubio-predefined-layouts__preview-page__item',
				{
					'kubio-predefined-layouts__preview-page__item--selected':
						isSelected,
				}
			) }
			onClick={ () => {
				onSelect( value );
			} }
		>
			<ScreenshotPreview
				isPro={ isPro }
				screenshot={ screenshot }
				label={ label }
				uniqueId={ uniqueId }
				{ ...favoriteProps }
			/>
		</div>
	);
} );

export { PageListItem };
