import { SuggestionsInput } from '@kubio/controls';
import { useKubioDataHelper } from '@kubio/core';
import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import {
	BaseControl,
	Button,
	Flex,
	MenuGroup,
	MenuItem,
	Modal,
} from '@wordpress/components';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { noop } from 'lodash';

const options = [
	{
		value: 'infographic-label',
		label: __( 'infographic label', 'kubio' ),
	},
	{
		value: 'infographic-number',
		label: __( 'infographic number', 'kubio' ),
	},

	{
		value: 'address',
		label: __( 'address', 'kubio' ),
	},
	{
		value: 'phone',
		label: __( 'phone number', 'kubio' ),
	},

	{
		value: 'email',
		label: __( 'email', 'kubio' ),
	},
];

const Item = ( { setIsModalVisible } ) => {
	return (
		<>
			<MenuGroup
				className={
					'kubio-block-settings-control kubio-block-settings-ai-desc'
				}
			>
				<MenuItem onClick={ () => setIsModalVisible( true ) }>
					{ __( 'AI block short desc', 'kubio' ) }
				</MenuItem>
			</MenuGroup>
		</>
	);
};

export const AIBlockShortDescription = () => {
	const [ isModalVisible, setIsModalVisible ] = useState( false );
	const [ desc, setDesc ] = useState( '' );

	const itemRef = useRef( { clientId: null, onClose: noop } );

	const { dataHelper } = useKubioDataHelper( {
		clientId: itemRef.current.clientId,
	} );

	useEffect( () => {
		setDesc( dataHelper.getAttribute( 'kubioAI.desc', '' ) );
	}, [ dataHelper, itemRef.current.clientId ] );

	const changeDescription = useCallback( () => {
		dataHelper.setAttribute( 'kubioAI.desc', desc || '' );
		setIsModalVisible( false );
		itemRef.current.onClose();
	}, [ dataHelper, desc ] );

	const onCancel = useCallback( () => {
		setIsModalVisible( false );
		itemRef.current.onClose();
	}, [] );

	const onShow = useCallback( ( onClose, clientId ) => {
		itemRef.current = {
			clientId,
			onClose,
		};
		setIsModalVisible( true );
	}, [] );

	return (
		<>
			{ isModalVisible && (
				<Modal
					title={ __( 'Element short description', 'kubio' ) }
					shouldCloseOnEsc={ false }
					shouldCloseOnClickOutside={ false }
					onRequestClose={ onCancel }
				>
					<BaseControl>
						<SuggestionsInput
							label={ __( 'Description', 'kubio' ) }
							options={ options }
							value={ desc }
							onChange={ setDesc }
							filterKeys={ [ 'value', 'label' ] }
							onSuggestionClick={ ( option, onClick ) =>
								onClick( option.value )
							}
							optionRender={ ( option ) => (
								<div className="kubio-ai-language-style-select-item">
									<span>{ option.label }</span>
									{ <i>{ option.value }</i> }
								</div>
							) }
						/>
					</BaseControl>
					<Flex align="flex-start">
						<Button variant="primary" onClick={ changeDescription }>
							{ __( 'Save', 'kubio' ) }
						</Button>

						<Button variant="secondary" onClick={ onCancel }>
							{ __( 'Cancel', 'kubio' ) }
						</Button>
					</Flex>
				</Modal>
			) }
			<BlockSettingsMenuControls>
				{ ( { onClose, firstBlockClientId } ) => (
					<Item
						setIsModalVisible={ () =>
							onShow( onClose, firstBlockClientId )
						}
					/>
				) }
			</BlockSettingsMenuControls>
		</>
	);
};
