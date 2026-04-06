import { useKubioNotices } from '@kubio/core';
import { PredesignedLayoutsIcon } from '@kubio/icons';
import { Button, Modal } from '@wordpress/components';
import {
	memo,
	useCallback,
	useEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ErrorBoundary } from 'react-error-boundary';
import { FavoritesDataWrapper } from './contexts';
import { ModalPagesContextWrapper } from './pages';
import { PageRenderer } from './pages/page-renderer';
import classNames from 'classnames';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';

const PredefinedLayouts = memo( ( { buttonIconOnly = false } ) => {
	const [ modalIsVisible, setModalIsVisible ] = useState( false );
	const [ initialParams, setInitialParams ] = useState( {} );
	const buttonRef = useRef();
	const onToggleVisible = useCallback( () => {
		setInitialParams( {} );
		setModalIsVisible( ! modalIsVisible );
	}, [ modalIsVisible, setModalIsVisible ] );
	const { createErrorNotice } = useKubioNotices();

	const { isEditingTemplatePart } = useSelect( ( select ) => {
		const { getEditedPostType, getEditedPostId } =
			select( 'kubio/edit-site' ) || {};

		const postType = getEditedPostType();

		const isEditingTemplatePart = postType === 'wp_template_part';

		return {
			isEditingTemplatePart,
		};
	}, [] );
	const onCloseModal = useCallback(
		( e ) => {
			//for cases like this: https://mantis.iconvert.pro/view.php?id=51356
			if ( e?.type === 'blur' ) {
				return;
			}
			setModalIsVisible( false );
		},
		[ setModalIsVisible ]
	);

	const onOpenTemplateGalleryEvent = useCallback(
		( e ) => {
			const data = e?.detail || {};
			setInitialParams( data );
			setModalIsVisible( true );
		},
		[ setModalIsVisible ]
	);

	useEffect( () => {
		document.body.addEventListener(
			'openTemplateGallery',
			onOpenTemplateGalleryEvent
		);

		return () => {
			document.body.removeEventListener(
				'openTemplateGallery',
				onOpenTemplateGalleryEvent
			);
		};
	}, [ onOpenTemplateGalleryEvent ] );

	const onErrorHandler = useCallback( () => {
		createErrorNotice( __( 'Something went wrong', 'kubio' ) );
	}, [ createErrorNotice ] );

	//disable the template gallery for template parts as it causes issues
	if ( isEditingTemplatePart ) {
		return <></>;
	}
	return (
		<>
			<Button
				ref={ buttonRef }
				onClick={ onToggleVisible }
				isPrimary
				icon={ PredesignedLayoutsIcon }
				className={ classNames( 'kubio-predefined-layouts__button', {
					'kubio-predefined-layouts__button--icon-only':
						buttonIconOnly,
				} ) }
				label={ __( 'Templates Gallery', 'kubio' ) }
				showTooltip={ true }
			>
				{ buttonIconOnly ? null : __( 'Templates Gallery', 'kubio' ) }
			</Button>
			<ErrorBoundary
				FallbackComponent={ FallBackComponent }
				onReset={ () => {
					setModalIsVisible( false );
				} }
				onError={ onErrorHandler }
			>
				<FavoritesDataWrapper>
					{ modalIsVisible && (
						<Modal
							className="kubio-predefined-layouts__modal"
							onRequestClose={ onCloseModal }
						>
							<ModalPagesContextWrapper
								onClose={ onCloseModal }
								initialParams={ initialParams }
							>
								<PageRenderer />
							</ModalPagesContextWrapper>
						</Modal>
					) }
				</FavoritesDataWrapper>
			</ErrorBoundary>
		</>
	);
} );

const FallBackComponent = ( { error, resetErrorBoundary } ) => {
	useEffect( () => {
		resetErrorBoundary();
	}, [] );
	return <></>;
};

export { PredefinedLayouts };
