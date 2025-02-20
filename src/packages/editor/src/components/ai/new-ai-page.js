import { AIWizard } from '@kubio/ai';
import {
	useGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import { getBackendData } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { addAction, removeAction } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { getPathAndQueryString } from '@wordpress/url';
import { STORE_NAME } from '../../store/constants';
import { ChangeEntityModal } from '../navigation-sidebar/navigation-panel/modals/change-entity-modal';
import { GenerateOverlay } from './ai-page-generator/generate-overlay';
import { useIsAIPageGenerating } from './hooks/use-is-page-generator';

const NewAIPageModal = ( { setIsModalVisible } ) => {
	const { saveEntityRecord } = useDispatch( 'core' );

	const setEditorReady = useSetGlobalSessionProp( 'ready' );
	const [ , setDisplayEmptyPageChecker ] = useGlobalSessionProp(
		'displayingEmptyPageChecked'
	);
	const [ internalShowModal, setInternalShowModal ] = useState( true );
	const { setPage, setIsNavigationPanelOpened } = useDispatch( STORE_NAME );
	const [ record, setRecord ] = useState( null );

	const [ displayEntityModal, setDisplayEntityModal ] = useState( false );

	const [ isSubmitting, setIsSubmitting ] = useState( false );

	const [ , setIsAIGeneratingStarted ] = useIsAIPageGenerating();
	const template = useSelect( ( select ) => {
		return (
			select( STORE_NAME )
				.getAvailablePageTemplates()
				.map( ( templateItem ) => templateItem.value )
				.find( ( slug ) => {
					if ( getBackendData( 'installedViaFreshSite' ) ) {
						return slug.endsWith( 'full-width' );
					}

					return slug === 'full-width';
				} ) || ''
		);
	} );

	const onSwitchToPage = useCallback( () => {
		if ( record ) {
			setPage( {
				type: record.type,
				slug: record.slug,

				path: getPathAndQueryString( record.link ),
				context: {
					postType: record.type,
					postId: record.id,
				},
			} );

			setIsSubmitting( false );
			setIsNavigationPanelOpened( false );
			setDisplayEmptyPageChecker( false );

			addAction(
				'kubio.editorIsReady',
				'kubio.editorIsReady.setIsAIGeneratingStarted',
				function () {
					removeAction(
						'kubio.editorIsReady',
						'kubio.editorIsReady.setIsAIGeneratingStarted'
					);
					setIsAIGeneratingStarted( true );
				}
			);

			setTimeout( () => setEditorReady( true ), 5000 );
			setIsModalVisible( false );
		}
	}, [
		record,
		setPage,
		setIsNavigationPanelOpened,
		setDisplayEmptyPageChecker,
		setIsModalVisible,
		setIsAIGeneratingStarted,
		setEditorReady,
	] );

	const onWizardFinished = async ( { pageContext } ) => {
		setIsSubmitting( true );
		setInternalShowModal( false );

		const { title } = pageContext;

		const newRecord = await saveEntityRecord( 'postType', 'page', {
			title,
			status: 'publish',
			template,
			meta: {
				saved_in_kubio: true,
			},
			kubio_ai_page_context: pageContext,
		} );

		if ( newRecord ) {
			setIsSubmitting( false );
			setDisplayEntityModal( true );
			setRecord( newRecord );
		}
	};

	return (
		<>
			{ internalShowModal && (
				<AIWizard
					onFinish={ onWizardFinished }
					onCancel={ () => setIsModalVisible( false ) }
					checkPageType={ false }
					isNewPageWizard={ true }
				/>
			) }

			{ isSubmitting && (
				<GenerateOverlay
					message={ __( 'Creating new page…', 'kubio' ) }
					withFooter={ false }
				/>
			) }
			{ displayEntityModal && (
				<ChangeEntityModal
					onComplete={ onSwitchToPage }
					closeModal={ () => setDisplayEntityModal( false ) }
					entityName={ record?.title?.rendered }
				/>
			) }
		</>
	);
};

export { NewAIPageModal };
