import { useKubioNotices } from '@kubio/core';
import { libraryLayoutsIcon } from '@kubio/icons';
import { Button, Icon, Modal } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { memo, useCallback, useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ErrorBoundary } from 'react-error-boundary';
import { FavoritesDataWrapper } from '../../header/predefined-layouts/contexts';
import {
	ModalPagesContextWrapper,
	PageRenderer,
} from '../../header/predefined-layouts/pages';
import classNames from 'classnames';

const FallBackComponent = ( { resetErrorBoundary } ) => {
	useEffect( () => {
		resetErrorBoundary();
	}, [ resetErrorBoundary ] );
	return <></>;
};

export const NavigationTemplateGallery = memo( () => {
	const [ modalIsVisible, setModalIsVisible ] = useState( false );
	const [ initialParams, setInitialParams ] = useState( {} );
	const onToggleVisible = useCallback( () => {
		setInitialParams( {} );
		setModalIsVisible( ! modalIsVisible );
	}, [ modalIsVisible, setModalIsVisible ] );
	const { createErrorNotice } = useKubioNotices();

	const { isEditingTemplatePart } = useSelect( ( select ) => {
		const { getEditedPostType } = select( 'kubio/edit-site' ) || {};

		const postType = getEditedPostType();

		return {
			isEditingTemplatePart: postType === 'wp_template_part',
		};
	}, [] );
	const onCloseModal = useCallback(
		( e ) => {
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

	return (
		<>
			{ /* a template part edited on its own has no Library button ( no starter sites, pages or content sections
			there ); the modal still opens for its header / footer designs ( the Structure panel button ) */ }
			{ ! isEditingTemplatePart && (
				<Button
					className={ classNames(
						'kubio-navigation-button kubio-navigation-template-gallery-button icon-and-text skip-active-arrow',
						{
							'is-active': modalIsVisible,
						}
					) }
					onClick={ onToggleVisible }
					showTooltip={ true }
					tooltipPosition="middle right"
					label={ __( 'Content library', 'kubio' ) }
				>
					<Icon icon={ libraryLayoutsIcon } size="30" />
					<span>{ __( 'Library', 'kubio' ) }</span>
				</Button>
			) }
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
