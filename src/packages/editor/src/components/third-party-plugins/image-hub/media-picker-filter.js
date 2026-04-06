import { useKubioBlockContext } from '@kubio/core';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useCallback } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';

import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const withImageHubImageControl = createHigherOrderComponent(
	( MediaPicker ) => ( props ) => {
		const { dataHelper } = useKubioBlockContext();
		const imageHubMediaTabLogicExists = !! top.imageHubMediaTabReactApp;
		if (
			! dataHelper ||
			( ! imageHubMediaTabLogicExists &&
				! top.imageHubMediaTabInitedFromKubio )
		) {
			return <MediaPicker { ...props } />;
		}

		const secondaryButton = useCallback( ( { type, open } ) => {
			if ( type !== 'image' ) {
				return <></>;
			}

			return (
				<Button
					isPrimary
					onClick={ () => {
						//not found a native function to open specific tab
						//so added a class to look for when the modal opens and
						//manually clicked the tab
						top.kubioOpenImageHubOnNextOpenedMediaPicker = true;

						open();
					} }
					className={
						'kubio-button-100 kubio-ai-button kubio-free-images-button'
					}
				>
					{ __( 'Free Images', 'kubio' ) }
				</Button>
			);
		}, [] );

		return <MediaPicker { ...props } secondaryButton={ secondaryButton } />;
	},
	'withImageHubImageControl'
);

addFilter(
	'kubio.control.media-picker',
	'kubio/control/image-hub-media-picker',
	withImageHubImageControl,
	4
);
