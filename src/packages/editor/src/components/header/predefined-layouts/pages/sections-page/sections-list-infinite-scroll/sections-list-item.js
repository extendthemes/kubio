import { ProItem, ProModalTextContext } from '@kubio/pro';
import { memo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import { CustomSectionPreview } from './custom-section-preview';

let isFreeBuild = true;

const SectionsListItem = memo( ( { value = {}, onSelect, onLoad } ) => {
	const {
		screenshot,
		isProOnFree,
		label,
		name,
		categoryLabelWithIndex,
		content,
		categories,
	} = value;

	const ref = useRef();

	const needsProBadge = isFreeBuild && isProOnFree;
	let ComponentTag = needsProBadge ? ProItem : ScreenshotPreview;
	let displayedLabel = categoryLabelWithIndex;

	let extraProps = {};
	if ( needsProBadge ) {
		extraProps = {
			isPro: isProOnFree,
			proBadgeOnly: !! content,
			urlArgs: {
				source: 'templates_gallery',
				content: label,
			},
		};
	}

	if ( categories.includes( 'kubio-content/custom' ) ) {
		extraProps = {
			...extraProps,
			content,
			name,
		};
		displayedLabel = label;
		ComponentTag = CustomSectionPreview;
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
				label={ displayedLabel }
				uniqueId={ name }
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
