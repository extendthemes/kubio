import { memo, useRef } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import { __ } from '@wordpress/i18n';
import { ProItem, ProModalTextContext } from '@kubio/pro';
import { Tooltip } from '@wordpress/components';

let isFreeBuild = true;

const SectionsListItem = memo( ( { value = {}, onSelect, onLoad } ) => {
	const { screenshot, isProOnFree, label, name, categoryLabelWithIndex } =
		value;

	const ref = useRef();

	const needsProBadge = isFreeBuild && isProOnFree;
	const ComponentTag = needsProBadge ? ProItem : ScreenshotPreview;

	let extraProps = {};
	if ( needsProBadge ) {
		extraProps = {
			urlArgs: {
				source: 'templates_gallery',
				content: label,
			},
		};
	}

	return (
		<ProModalTextContext.Provider
			value={ __(
				'This section is available only in the PRO version.',
				'kubio'
			) }
		>
			<ComponentTag
				tag={ ScreenshotPreview }
				ref={ ref }
				title={ label }
				screenshot={ screenshot }
				label={ categoryLabelWithIndex }
				uniqueId={ name }
				isPro={ isProOnFree }
				isLandscape={ true }
				onClick={ () => onSelect( value ) }
				favoriteType="section"
				favoriteId={ name }
				onLoad={ onLoad }
				addImageType={ false }
				{ ...extraProps }
			/>
		</ProModalTextContext.Provider>
	);
} );

export { SectionsListItem };
