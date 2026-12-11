/**
 * External dependencies
 */
/**
 * WordPress dependencies
 */
import {
	Button,
	DropdownMenu,
	MenuGroup,
	MenuItem,
	Modal,
	NavigableMenu,
	TextControl,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';
import { filter, find, includes, kebabCase, map, uniq } from 'lodash';
import { STORE_NAME } from '../../../store/constants';
import { TEMPLATES_NEW_OPTIONS } from './constants';

// a custom template starts from the site's page template ( header, post content, footer )
const CUSTOM_TEMPLATE_CONTENT_SOURCES = [
	'page',
	'singular',
	'single',
	'index',
];

const getTemplateContent = ( template ) =>
	typeof template?.content === 'string'
		? template.content
		: template?.content?.raw;

const CustomTemplateModal = ( { templates, onClose } ) => {
	const [ title, setTitle ] = useState( '' );
	const { addTemplate } = useDispatch( STORE_NAME );

	const source = CUSTOM_TEMPLATE_CONTENT_SOURCES.map( ( slug ) =>
		find( templates, { slug } )
	).find( ( template ) => getTemplateContent( template ) );

	const onCreate = ( event ) => {
		event.preventDefault();
		if ( ! title.trim() ) {
			return;
		}

		// the slug WordPress uses for custom templates; they can be picked for any page or post
		addTemplate( {
			slug: `wp-custom-template-${ kebabCase( title ) }`,
			title: title.trim(),
			content:
				getTemplateContent( source ) ||
				'__KUBIO_REPLACE_WITH_APPROPRIATE_CONTENT__',
			status: 'publish',
			kubio_template_source: 'kubio-custom',
		} );
		onClose();
	};

	return (
		<Modal
			title={ __( 'Create custom template', 'kubio' ) }
			onRequestClose={ onClose }
			className="edit-site-navigation-panel__custom-template-modal"
		>
			<form onSubmit={ onCreate }>
				<TextControl
					label={ __( 'Name', 'kubio' ) }
					help={ __(
						'Custom templates can be assigned to any page or post.',
						'kubio'
					) }
					value={ title }
					onChange={ setTitle }
					placeholder={ __( 'e.g. Wide page', 'kubio' ) }
					__nextHasNoMarginBottom
				/>
				<div className="edit-site-navigation-panel__custom-template-modal-actions">
					<Button variant="tertiary" onClick={ onClose }>
						{ __( 'Cancel', 'kubio' ) }
					</Button>
					<Button
						variant="primary"
						type="submit"
						disabled={ ! title.trim() }
					>
						{ __( 'Create', 'kubio' ) }
					</Button>
				</div>
			</form>
		</Modal>
	);
};

export default function NewTemplateDropdown() {
	const { defaultTemplateTypes, templates, classicThemePrimaryTemplates } =
		useSelect( ( select ) => {
			const { getSettings } = select( STORE_NAME );
			// all of them: with the default page size a template past the first 10 looked missing ( search → search-2 )
			const templateEntities = select( 'core' ).getEntityRecords(
				'postType',
				'wp_template',
				{ per_page: -1 }
			);
			return {
				defaultTemplateTypes: getSettings().defaultTemplateTypes,
				classicThemePrimaryTemplates:
					getSettings().classicThemePrimaryTemplates,
				templates: templateEntities,
			};
		}, [] );
	const { addTemplate } = useDispatch( STORE_NAME );
	const [ isCustomModalOpen, setIsCustomModalOpen ] = useState( false );

	const createTemplate = ( slug ) => {
		const { title, description } = find( defaultTemplateTypes, { slug } );
		addTemplate( {
			content: '__KUBIO_REPLACE_WITH_APPROPRIATE_CONTENT__',
			excerpt: description,
			// Slugs need to be strings, so this is for template `404`
			slug: slug.toString(),
			status: 'publish',
			title,
			kubio_template_source: 'kubio-custom',
		} );
	};

	// wait for the templates, or every template looks missing
	if ( ! templates ) {
		return null;
	}

	const existingTemplateSlugs = map( templates, 'slug' );

	const missingTemplates = filter(
		defaultTemplateTypes,
		( template ) =>
			includes(
				uniq( [
					...TEMPLATES_NEW_OPTIONS,
					...classicThemePrimaryTemplates,
				] ),
				template.slug
			) && ! includes( existingTemplateSlugs, template.slug )
	);

	return (
		<>
			<DropdownMenu
				className="edit-site-navigation-panel__new-template-dropdown"
				icon={ null }
				label={ __( 'Add Template', 'kubio' ) }
				popoverProps={ {
					noArrow: false,
				} }
				toggleProps={ {
					children: (
						<Button
							isPrimary
							icon={ plus }
							iconPosition={ 'right' }
							className={ 'kubio-new-page-btn' }
							label={ __( 'New', 'kubio' ) }
						>
							{
								// translators: button label to create a new template; "New" as an adjective used as a short action label
								__( 'New', 'kubio' )
							}
						</Button>
					),
				} }
			>
				{ ( { onClose } ) => (
					<NavigableMenu className="edit-site-navigation-panel__new-template-popover">
						{ !! missingTemplates.length && (
							<MenuGroup label={ __( 'Add Template', 'kubio' ) }>
								{ map(
									missingTemplates,
									( { title, description, slug } ) => (
										<MenuItem
											info={ description }
											key={ slug }
											onClick={ () => {
												createTemplate( slug );
												onClose();
											} }
										>
											{ title }
										</MenuItem>
									)
								) }
							</MenuGroup>
						) }
						<MenuGroup>
							<MenuItem
								info={ __(
									'A template with a name of your choice, to assign to any page or post.',
									'kubio'
								) }
								onClick={ () => {
									setIsCustomModalOpen( true );
									onClose();
								} }
							>
								{ __( 'Custom template', 'kubio' ) }
							</MenuItem>
						</MenuGroup>
					</NavigableMenu>
				) }
			</DropdownMenu>
			{ isCustomModalOpen && (
				<CustomTemplateModal
					templates={ templates }
					onClose={ () => setIsCustomModalOpen( false ) }
				/>
			) }
		</>
	);
}
