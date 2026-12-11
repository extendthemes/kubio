import { InputControl } from '@kubio/controls';
import { BaseControl, Button, Popover } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { store as noticesStore } from '@wordpress/notices';

// disabled while the menus load
export const CreateMenuButton = ( { disabled = false } ) => {
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
	const [ isCreating, setIsCreating ] = useState( false );
	const [ name, setName ] = useState( '' );
	const ref = useRef();
	const { saveMenu } = useDispatch( 'core' );
	const { createErrorNotice, createInfoNotice } = useDispatch( noticesStore );

	const onClick = useCallback( () => {
		if ( isCreating ) {
			createInfoNotice(
				__( 'Another menu creation is in progress', 'kubio' ),
				{
					type: 'snackbar',
				}
			);
			return;
		}

		setIsPopoverVisible( ! isPopoverVisible );
		setName( '' );
	}, [ isPopoverVisible, setIsPopoverVisible, isCreating ] );

	const onSave = useCallback( async () => {
		if ( isCreating ) {
			return;
		}

		setIsCreating( true );
		try {
			await saveMenu( { name } );
		} catch ( e ) {
			createErrorNotice( __( 'Menu creation failed', 'kubio' ), {
				type: 'snackbar',
			} );
		}
		setIsPopoverVisible( false );
		setIsCreating( false );
	}, [ setIsPopoverVisible, saveMenu, name, isCreating, setIsCreating ] );

	return (
		<>
			<BaseControl className={ 'kubio-create-menu-button' }>
				<Button
					onClick={ onClick }
					isPrimary
					className={ 'kubio-button-100' }
					ref={ ref }
					isBusy={ isCreating }
					disabled={ disabled }
				>
					{ __( 'Create menu', 'kubio' ) }
				</Button>
			</BaseControl>
			{ isPopoverVisible && (
				<Popover
					position={ 'middle left' }
					className={
						'kubio-options-popover kubio-create-menu-name-popover'
					}
					anchorRef={ ref.current }
					onClose={ () => setIsPopoverVisible( false ) }
					offset={ 6 }
				>
					<div>
						<BaseControl>
							<InputControl
								label={ __( 'Menu name', 'kubio' ) }
								onChange={ setName }
								value={ name }
								disabled={ isCreating }
							/>
						</BaseControl>
						<BaseControl>
							<Button
								onClick={ onSave }
								isPrimary
								disabled={ isCreating }
								isBusy={ isCreating }
								className={ 'kubio-button-100' }
							>
								{ __( 'Create menu', 'kubio' ) }
							</Button>
						</BaseControl>
					</div>
				</Popover>
			) }
		</>
	);
};
