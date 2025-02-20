import { AIWizard, useIsAIConnected } from '@kubio/ai';
import { useKubioNotices } from '@kubio/core';
import { useCallback, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { isFunction, noop } from 'lodash';

const noticeOptions = {
	isDismissable: true,
	duration: 10000,
};

export const useIsAISetupComplete = () => {
	const [ isAIConnected ] = useIsAIConnected();
	const [ show, setShowModal ] = useState( false );
	const onFinishRef = useRef( noop );

	const openModel = useCallback( ( callback ) => {
		setShowModal( true );
		onFinishRef.current = callback;
	}, [] );

	const check = useCallback(
		( callback ) => {
			if ( isAIConnected ) {
				callback?.();
			} else {
				openModel( callback );
			}
		},
		[ isAIConnected, openModel ]
	);

	const { createSuccessNotice } = useKubioNotices();

	const onFinish = useCallback( () => {
		setShowModal( false );
		if ( isFunction( onFinishRef.current ) ) {
			onFinishRef.current();
		} else {
			createSuccessNotice(
				__( `Kubio AI connected successfully!`, 'kubio' ),
				noticeOptions
			);
		}
	}, [ createSuccessNotice ] );

	const modal = show && (
		<AIWizard
			onFinish={ onFinish }
			onCancel={ () => setShowModal( false ) }
			isFrontPage={ false }
			isSetup={ true }
		/>
	);

	return [ modal, check, isAIConnected, openModel ];
};
