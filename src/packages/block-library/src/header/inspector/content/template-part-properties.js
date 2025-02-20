import { GutentagSelectWithDelete, TemplatePartWizard } from '@kubio/controls';
import {
	useKubioNotices,
	useTemplateData,
	withComputedData,
} from '@kubio/core';
import { ProItem } from '@kubio/pro';
import {
	BaseControl,
	Button,
	ButtonGroup,
	Modal,
	PanelBody,
} from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import _ from 'lodash';

const Panel_ = ( { computed, type, beforeComponent, afterComponent } = {} ) => {
	const { currentTemplate, templatePartsOptions, config } =
		useTemplateData( type );
	const { currentSlug } = computed;
	const [ modalData, setModalData ] = useState( {
		show: false,
		slug: null,
	} );

	const [ showAddWizard, setShowAddWizard ] = useState( false );
	const openModal = ( slug ) => {
		setModalData( { show: true, slug } );
	};
	const closeModal = () => {
		setModalData( { show: false, slug: null } );
	};

	const { createErrorNotice, createSuccessNotice } = useKubioNotices();
	const { deleteEntityRecord } = useDispatch( 'core' );
	const typeLabel = _.get( config, 'label', __( 'Part', 'kubio' ) );

	const onTemplatePartDelete = async () => {
		closeModal();
		const templatePartSlug = _.get( modalData, 'slug' );

		const templatePart = templatePartsOptions.find(
			( part ) => part.value === templatePartSlug
		);
		try {
			await deleteEntityRecord(
				'postType',
				'wp_template_part',
				templatePart.id
			);
			createSuccessNotice(
				`${ _.capitalize( typeLabel ) } deleted successfully`
			);
		} catch ( e ) {
			createErrorNotice(
				`Could not delete ${ typeLabel.toLowerCase() }. Please try again later`
			);
		}
	};

	let currentTemplateLabel = _.get( currentTemplate, 'title.rendered' );
	currentTemplateLabel = _.startCase( currentTemplateLabel );

	const modalIsOpen = _.get( modalData, 'show' );

	return (
		<PanelBody
			title={ sprintf(
				// translators: %s: type label
				__( '%s settings', 'kubio' ),
				_.capitalize( typeLabel )
			) }
		>
			{ beforeComponent }
			<GutentagSelectWithDelete
				label={ sprintf(
					// translators: %1$s: type label, %2$s: current template label
					__( 'Page %1$s for "%2$s"', 'kubio' ),
					typeLabel.toLowerCase(),
					currentTemplateLabel
				) }
				options={ templatePartsOptions }
				inlineLabel={ false }
				onDelete={ openModal }
				{ ...currentSlug }
			/>
			<BaseControl>
				<ProItem
					tag={ Button }
					onClick={ () => {
						if ( ! showAddWizard ) {
							setShowAddWizard( true );
						}
					} }
					isPrimary
					className={ 'kubio-button-100' }
					urlArgs={ {
						source: type,
						content: `create-new`,
					} }
				>
					{ sprintf(
						// translators: %s: type label
						__( 'Create new %s', 'kubio' ),
						typeLabel.toLowerCase()
					) }
					{ showAddWizard && (
						<TemplatePartWizard
							type={ type }
							onClose={ () => {
								setShowAddWizard( false );
							} }
						/>
					) }
				</ProItem>
			</BaseControl>

			{ modalIsOpen && (
				<Modal
					title={ `Delete ${ typeLabel.toLowerCase() }?` }
					onRequestClose={ closeModal }
				>
					<p>
						{ __( 'Are you sure you want to delete it?', 'kubio' ) }
					</p>
					<ButtonGroup
						className={ 'h-template-part-modal__button-group' }
					>
						<Button isSecondary onClick={ closeModal }>
							{ __( 'Cancel', 'kubio' ) }
						</Button>
						<Button
							isPrimary
							isDestructive
							onClick={ onTemplatePartDelete }
						>
							{ __( 'Delete', 'kubio' ) }
						</Button>
					</ButtonGroup>
				</Modal>
			) }
			{ afterComponent }
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	return {
		currentSlug: dataHelper.useAttributePath( 'slug' ),
	};
};

const Panel = withComputedData( useComputed )( Panel_ );

export default Panel;
