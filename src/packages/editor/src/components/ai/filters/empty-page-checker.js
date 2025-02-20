import { AIWizard } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { findBlockByName } from '@kubio/utils';
import { useSelect } from '@wordpress/data';
import { useEffect, useLayoutEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { useKubioEditorStateContext } from '../../editor/editor-state-provider';
import { useIsAIPageGenerating } from '../hooks/use-is-page-generator';
import { NewPageButtonAndModal } from '../new-page';

// -1 - canceled / 0 - untouched / 1 - visible
const modalStates = {
	CANCELLED: -1,
	INITIAL: 0,
	VISIBLE: 1,
};

export const EmptyPageChecker = () => {
	const { isReady: isEditorReady } = useKubioEditorStateContext();
	const [ currentState, setModalState ] = useState( modalStates.INITIAL );
	const [ aiModalIsVisible, setAiModalIsVisible ] = useState( false );
	const [ isAIGeneratingStarted, setIsAIGeneratingStarted ] =
		useIsAIPageGenerating();

	const [ displayEmptyPageChecker, setDisplayEmptyPageChecker ] =
		useGlobalSessionProp( 'displayingEmptyPageChecked', true );

	const onWizardFinished = () => {
		setModalState( modalStates.CANCELLED );
		setAiModalIsVisible( false );
		setIsAIGeneratingStarted( true );
	};

	const { isAIEnabled, isWooPage } = useSelect( ( select ) => {
		return {
			isAIEnabled: select( STORE_KEY ).isAICapabilityEnabled(),
			isWooPage: select( STORE_KEY ).getIsWooCommercePage(),
		};
	}, [] );

	const { contentLength, isFrontPage, isPage, isBlogPage } = useSelect(
		( select ) => {
			const { getBlocks, getBlockOrder } = select( 'core/block-editor' );
			const blocks = getBlocks() || [];

			const {
				getIsFrontPage = _.noop,
				getPage = _.noop,
				getIsBlogPage = _.noop,
			} = select( 'kubio/edit-site' ) || {};

			const page = getPage() || {};
			const contentBlock = findBlockByName( blocks, 'core/post-content' );
			const contentClientId = contentBlock?.clientId;

			return {
				isFrontPage: getIsFrontPage(),
				isBlogPage: getIsBlogPage(),
				contentLength: getBlockOrder( contentClientId )?.length,
				isPage: _.get( page, 'context.postType' ) === 'page',
			};
		}
	);

	useEffect( () => {
		if ( isEditorReady ) {
			setModalState( modalStates.INITIAL );
		}
	}, [ isEditorReady ] );

	useLayoutEffect( () => {
		// initial state of the modal is null, if users closes it then it is marked as false
		if ( currentState === modalStates.CANCELLED ) {
			return;
		}

		if ( ! isEditorReady || ! isAIEnabled ) {
			return;
		}

		if ( isAIGeneratingStarted ) {
			setModalState( modalStates.CANCELLED );
			return;
		}

		if ( ! isPage || isFrontPage || isWooPage || isBlogPage ) {
			return;
		}

		if ( ! contentLength ) {
			if ( ! displayEmptyPageChecker ) {
				setModalState( modalStates.CANCELLED );
				setDisplayEmptyPageChecker( false );
				return;
			}

			return setModalState( modalStates.VISIBLE );
		}

		setModalState( modalStates.CANCELLED );
	}, [
		isEditorReady,
		contentLength,
		isFrontPage,
		isPage,
		isAIGeneratingStarted,
		isAIEnabled,
		aiModalIsVisible,
		currentState,
		displayEmptyPageChecker,
		setDisplayEmptyPageChecker,
		isWooPage,
		isBlogPage,
	] );

	return (
		<>
			{ currentState === modalStates.VISIBLE && (
				<NewPageButtonAndModal
					showButton={ false }
					initialModalIsVisible={ true }
					onNewAiPage={ () => {
						setModalState( modalStates.CANCELLED );
						setAiModalIsVisible( true );
					} }
					onNewKubioPage={ () => {
						setModalState( modalStates.CANCELLED );
					} }
					onCancel={ () => {
						setModalState( modalStates.CANCELLED );
					} }
					title={ __( 'Generate page content', 'kubio' ) }
					description={ __(
						'Choose a method to generate content for the current page',
						'kubio'
					) }
				/>
			) }
			{ aiModalIsVisible && (
				<AIWizard
					onFinish={ onWizardFinished }
					onCancel={ () => {
						setModalState( modalStates.CANCELLED );
						setAiModalIsVisible( false );
					} }
					isRegenerate={ true }
					forceGenerateTitle={ true }
				/>
			) }
		</>
	);
};
