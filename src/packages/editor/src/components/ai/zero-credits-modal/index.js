import { getAIInfo, useAIServiceInfo } from '@kubio/ai';
import { useAddWPAction, useKubioNotices } from '@kubio/core';
import { KubioAI } from '@kubio/icons';
import { Log } from '@kubio/log';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Icon,
	Modal,
} from '@wordpress/components';
import { useCallback, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { close } from '@wordpress/icons';
import classNames from 'classnames';
import { applyFilters } from '@wordpress/hooks';

let Content = <></>;

import { FreeModalContent } from './free-modal-content';
Content = FreeModalContent;

export const ZeroCreditsModal = () => {
	const message = useRef( {} );
	const [ isModalVisible, setShowModal ] = useState( false );

	const onTrigger = useCallback( ( data = {} ) => {
		if ( applyFilters( 'kubio.dismissZeroCreditsModal', false ) ) {
			return;
		}

		const type = data.type || 'general';

		switch ( type ) {
			case 'page_generation':
				message.current = {
					title: __( 'Credit status', 'kubio' ),
					message: __(
						'You currently do not have enough credits to generate a new page. To continue using this feature, please consider purchasing more credits.',
						'kubio'
					),
				};
				break;
			case 'general':
				message.current = {
					title: __( 'Credit status', 'kubio' ),
					message: __(
						'You currently do not have enough credits. To continue using this feature, please consider purchasing more credits',
						'kubio'
					),
				};
				break;
		}

		setShowModal( true );
	}, [] );
	useAddWPAction( 'kubio.ai.zero_credits', onTrigger );

	const [ aiInfo, updateAIInfo ] = useAIServiceInfo();
	const { createSuccessNotice } = useKubioNotices();

	const refresh = useCallback( async () => {
		setShowModal( false );
		try {
			const {
				remaining_credits: remainingCredits = 0,
				per_page_credits: perPageCredits = 30,
			} = await getAIInfo();

			updateAIInfo( {
				...aiInfo,
				state: 'ready',
				remainingCredits,
				perPageCredits,
			} );

			createSuccessNotice( __( 'Credit status updated!', 'kubio' ), {
				type: 'snackbar',
				duration: 3000,
			} );
		} catch ( e ) {
			Log.error( 'Zero credits modal', e );
		}
	}, [ aiInfo, createSuccessNotice, updateAIInfo ] );

	const onCancel = useCallback( () => {
		setShowModal( false );
	}, [] );

	return (
		isModalVisible && (
			<Modal
				className={ classNames(
					'kubio-ai-wizard-modal auto kubio-ai-zero-credits-upgrade-modal'
				) }
				overlayClassName={
					'kubio-ai-zero-credits-upgrade__close-modal'
				}
				__experimentalHideHeader={ KUBIO_ENV.IS_FREE }
				title={
					KUBIO_ENV.IS_PRO ? (
						<Flex>
							<FlexBlock className="kubio-ai-wizard-modal__title">
								<Icon
									icon={ KubioAI }
									className="kubio-ai-logo-colored kubio-ai-logo-animated"
								/>
								{ message.current.title }
							</FlexBlock>
							<FlexItem>
								<Button
									onClick={ onCancel }
									icon={ close }
									label={ __( 'Close', 'kubio' ) }
								/>
							</FlexItem>
						</Flex>
					) : null
				}
				isDismissible={ false }
			>
				<Content
					message={ message.current.message }
					refresh={ refresh }
					onCancel={ onCancel }
				/>
			</Modal>
		)
	);
};
