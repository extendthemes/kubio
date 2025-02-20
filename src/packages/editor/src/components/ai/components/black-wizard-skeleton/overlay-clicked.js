import { mergeNoArrays, staticAssetURL } from '@kubio/utils';
import { arrowLeft, Icon, close } from '@wordpress/icons';
import { Button, Popover } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { useBlackWizardContext } from '../index';

const OverlayClicked = ( { footerRef } ) => {
	const { setOverlayClicked } = useBlackWizardContext();
	return (
		<Popover
			anchorRef={ footerRef }
			className={
				'kubio-options-popover kubio-editor-ai-post-generate-interface__wizard__overlay-popup'
			}
			position={ 'top' }
			offset={ 10 }
			animate={ true }
			noArrow={ true }
			onClose={ () => {
				setOverlayClicked( false );
			} }
		>
			<Button
				icon={ close }
				onClick={ () => setOverlayClicked( false ) }
			/>
			<img src={ staticAssetURL( 'ai-assets/info-icon.svg' ) } />
			<h4>
				{ __(
					'You can edit the content of the website after you finish the setup.',
					'kubio'
				) }
			</h4>
		</Popover>
	);
};

export { OverlayClicked };
