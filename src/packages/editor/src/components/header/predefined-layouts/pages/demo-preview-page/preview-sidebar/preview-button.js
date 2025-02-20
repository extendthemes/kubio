import { memo, useMemo, useRef } from '@wordpress/element';
import { Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { PreviewIcon } from '@kubio/icons';
import { ModalTooltip } from '@kubio/controls';

const PreviewButton = memo( ( { currentDemoSite, selectedDemoPart } ) => {
	const url = currentDemoSite?.preview;
	const linkRef = useRef();

	const previewUrl = useMemo( () => {
		const { pagePreviewUrl } = selectedDemoPart || {};
		return pagePreviewUrl ? pagePreviewUrl : url;
	}, [ url, selectedDemoPart ] );

	return (
		<>
			<a
				ref={ linkRef }
				href={ previewUrl }
				target="_blank"
				className="kubio-predefined-layouts__preview-page__sidebar__preview-button"
				rel="noreferrer"
			>
				<Icon icon={ PreviewIcon } />
			</a>
			<ModalTooltip anchorRef={ linkRef }>
				{ __( 'Live Preview', 'kubio' ) }
			</ModalTooltip>
		</>
	);
} );

export { PreviewButton };
