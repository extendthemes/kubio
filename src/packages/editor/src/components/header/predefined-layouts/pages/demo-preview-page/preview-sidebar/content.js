import { memo, useEffect, useState } from '@wordpress/element';
import { ScreenshotPreview } from '../../../common/screenshot-preview';
import { LoadingContent } from './loading-content';
import { PreviewButton } from './preview-button';
import { ModalLayout } from '../../../modal-layout';

const Content = memo(
	( {
		selectedDemoPart,
		currentDemoSite,
		demoPartsIsLoaded,
		currentDemoParts,
	} ) => {
		const [ preloadedImages, setPreloadedImages ] = useState( false );
		const { uniqueId } = selectedDemoPart || {};

		const previewButton = (
			<PreviewButton
				currentDemoSite={ currentDemoSite }
				selectedDemoPart={ selectedDemoPart }
			/>
		);

		useEffect( () => {
			if ( selectedDemoPart && ! preloadedImages ) {
				setPreloadedImages( true );
				preloadFullImages( currentDemoParts, selectedDemoPart );
			}
		}, [ selectedDemoPart ] );

		return (
			<ModalLayout.Sidebar.Content>
				{ demoPartsIsLoaded && (
					<ScreenshotPreview
						key={ uniqueId }
						showFull={ true }
						showAnimationAtLoad={ true }
						labelSlot={ previewButton }
						showFavorite={ false }
						addUniquePreviewAttribute={ false }
						{ ...selectedDemoPart }
					/>
				) }
				{ ! demoPartsIsLoaded && <LoadingContent /> }
			</ModalLayout.Sidebar.Content>
		);
	}
);

/**
 * This function creates some dummy images to predownload the full height images for the pages in the selected demo site
 *
 * @param {Array}  currentDemoParts
 * @param {Object} selectedDemoPart
 */
function preloadFullImages( currentDemoParts, selectedDemoPart ) {
	if ( ! Array.isArray( currentDemoParts ) || ! selectedDemoPart ) {
		return;
	}

	const currentImage = new window.Image();

	currentImage.onload = () => {
		const remainingDemoParts = currentDemoParts.filter(
			( demoPart ) => demoPart.uniqueId !== selectedDemoPart?.uniqueId
		);
		remainingDemoParts.forEach( ( demoPart ) => {
			const newImage = new window.Image();
			newImage.src = demoPart.screenshotFull;
		} );
	};
	currentImage.src = selectedDemoPart?.screenshotFull;
}

export { Content };
