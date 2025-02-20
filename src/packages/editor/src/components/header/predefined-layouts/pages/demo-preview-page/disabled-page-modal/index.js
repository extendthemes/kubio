import { PredefinedLayoutsInnerModal } from '../../../common';
import { DisabledNotice } from '../disabled-notice';
const { memo } = require( '@wordpress/element' );
import { __ } from '@wordpress/i18n';
import { useCallback, useMemo, useRef, useState } from '@wordpress/element';

const DisabledPageModal = memo( ( { onClose } ) => {
	const [ hideModal, setHideModal ] = useState( false );

	const onShowAction = useCallback( () => {
		setHideModal( true );
	}, [ setHideModal ] );

	//Discard changes adds a new modal. To not have 2 overlays over each other. When the action starts we hide this modal
	const modalClassName = useMemo( () => {
		if ( ! hideModal ) {
			return;
		}
		return 'invisible';
	}, [ hideModal ] );

	return (
		<PredefinedLayoutsInnerModal
			title={
				<div>
					{ __( "This content can't be imported here", 'kubio' ) }
				</div>
			}
			onClose={ onClose }
			className={ modalClassName }
		>
			<DisabledNotice
				onAction={ onClose }
				onClose={ onClose }
				onShowAction={ onShowAction }
				fromPopup={ true }
			/>
		</PredefinedLayoutsInnerModal>
	);
} );

export { DisabledPageModal };
