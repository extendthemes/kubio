/**
 * WordPress dependencies
 */
import {
	BlockPlaceholder,
	SmallPlaceholder,
	useTemplateOverlayContext,
} from '@kubio/controls';
import { isKubioEditor, silentDispatch } from '@kubio/core';
import { InnerBlocks, useBlockProps, Warning } from '@wordpress/block-editor';
import { Button, Spinner } from '@wordpress/components';
import { store as coreStore, useEntityBlockEditor } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { memo, useEffect, useRef } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import _, { first, intersection, isArray, noop } from 'lodash';
import { useNoRecursiveRenders } from '../recursive-renders';
import { TemplatePartAdvancedControls } from './advanced-controls';
/**
 * Internal dependencies
 */
import { EMPTY_ARRAY } from '@kubio/constants';
import { addQueryArgs } from '@wordpress/url';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../hooks/use-kubio-inner-block-props';
import TemplatePartPlaceholder from './placeholder';

// set kubio-* parts first for 3rd party themes
// on supported themes the kubio-* templates will not exists
const defaultKubioTemplateParts = [
	'kubio-header',
	'kubio-footer',

	'kubio-blog-sidebar',
	'kubio-page-sidebar',

	'header',
	'footer',
	'sidebar',
];

const ALLOWED_BLOCKS = [ NamesOfBlocks.SECTION, NamesOfBlocks.NAVIGATION ];

const TemplatePartEdit = memo( function TemplatePartEditComponent( {
	attributes,
	setAttributes,
	isSelected,
	clientId,
	innerBlocksProps: extraInnerBlocksProps,
	tagName: tagNameProp,
	blockArea = undefined,
	displayAppender = false,
} ) {
	let { slug = null, theme = null, tagName } = attributes;

	const overlayProps = useTemplateOverlayContext();

	const partsForAreaLoaded = useRef( false );
	const partsForArea = useSelect(
		( select ) => {
			if ( partsForAreaLoaded.current ) {
				return [];
			}

			const { getEntityRecords } = select( 'core' );
			let parts = getEntityRecords( 'postType', 'wp_template_part', {
				per_page: -1,
			} );

			parts = parts
				?.filter( ( { area } ) => area === blockArea )
				?.map( ( { id } ) => id.split( '//' ).pop() );
			return parts;
		},
		[ blockArea ]
	);

	tagName = tagNameProp || tagName;

	const templatePartId = theme && slug ? theme + '//' + slug : null;

	const currentTheme = useSelect(
		( select ) => select( 'core' ).getCurrentTheme()?.stylesheet
	);
	/**
	 * make an educated guess for possible part to load
	 * or add the first available one
	 */
	useEffect( () => {
		if ( isArray( partsForArea ) && ! slug ) {
			partsForAreaLoaded.current = true;
			let nextSlug = first(
				intersection( defaultKubioTemplateParts, partsForArea )
			);

			if ( ! nextSlug ) {
				nextSlug = first( partsForArea );
			}

			if ( nextSlug ) {
				silentDispatch( () => {
					setAttributes( { theme: currentTheme, slug: nextSlug } );
				} );
			}
		}
	}, [ currentTheme, partsForArea, setAttributes, slug ] );

	const blockTitle = useSelect(
		( select ) =>
			select( 'core/blocks' )?.getBlockType(
				select( 'core/block-editor' )?.getBlock( clientId )?.name
			)?.title,
		[ clientId ]
	);

	// set the current stylesheet as theme if none is avaialble
	useEffect( () => {
		if ( ! theme && currentTheme ) {
			silentDispatch( () => setAttributes( { theme: currentTheme } ) );
		}
	}, [ theme, currentTheme, setAttributes ] );

	const [ hasAlreadyRendered, RecursionProvider ] =
		useNoRecursiveRenders( templatePartId );

	// Set the postId block attribute if it did not exist,
	// but wait until the inner blocks have loaded to allow
	// new edits to trigger this.
	const { isResolved, isMissing, defaultWrapper } = useSelect(
		( select ) => {
			const { getEditedEntityRecord, hasFinishedResolution } =
				select( coreStore );

			const getEntityArgs = [
				'postType',
				'wp_template_part',
				templatePartId,
			];
			const entityRecord = templatePartId
				? getEditedEntityRecord( ...getEntityArgs )
				: null;
			const hasResolvedEntity = templatePartId
				? hasFinishedResolution(
						'getEditedEntityRecord',
						getEntityArgs
				  )
				: false;

			const areas =
				select( coreStore ).getCurrentTheme()
					?.default_template_part_areas || EMPTY_ARRAY;
			const defaultWrapperElement = areas.find(
				( { area } ) =>
					area === ( entityRecord?.area || attributes.area )
			)?.area_tag;

			return {
				isResolved: hasResolvedEntity,
				isMissing: hasResolvedEntity && _.isEmpty( entityRecord ),
				defaultWrapper: defaultWrapperElement || 'div',
			};
		},
		[ templatePartId, attributes.area ]
	);

	const blockProps = useBlockProps( {
		className: classNames(
			'kubio-template-part',
			overlayProps.containerClass
		),
		...overlayProps.containerEvents,
		ref: overlayProps.containerRef,
	} );
	const isPlaceholder = ! slug;
	const isEntityAvailable = ! isPlaceholder && ! isMissing && isResolved;
	const TagName = tagName || defaultWrapper;

	const buttonRef = useRef();
	useEffect( () => {
		const editTemplatePart = () => {
			const url = addQueryArgs(
				window?.kubioUtilsData?.admin_url + 'admin.php',
				{
					page: 'kubio',
					postId: templatePartId,
					postType: 'wp_template_part',
				}
			);
			window.location = url;
		};

		if ( buttonRef.current ) {
			const el = buttonRef.current;
			el.addEventListener( 'mousedown', editTemplatePart, true );

			return () => {
				el.removeEventListener( 'mousedown', editTemplatePart, true );
			};
		}
	}, [ templatePartId ] );

	const [ blocks = EMPTY_ARRAY, onInput = noop, onChange = noop ] =
		useEntityBlockEditor( 'postType', 'wp_template_part', {
			id: templatePartId,
		} );

	const innerBlocksPropsBase = useKubioInnerBlockProps( blockProps, {
		value: blocks,
		onInput,
		onChange,
		renderAppender:
			blocks.length > 0
				? displayAppender
				: InnerBlocks.ButtonBlockAppender,

		allowedBlocks: ALLOWED_BLOCKS,
		...extraInnerBlocksProps,
	} );

	if ( ! isKubioEditor() ) {
		const kubioEditorURL = window?.kubioUtilsData?.kubioEditorURL;
		const blockPropsWithoutInert = _.unset( { ...blockProps }, 'inert' );
		return (
			<div
				{ ...blockPropsWithoutInert }
				// the content after it does not overlap it ( section/editor.scss )
				className={ 'kubio-template-part-placeholder' }
			>
				<BlockPlaceholder
					className={ 'h-block-placeholder--centered' }
					title={
						// translators: %s - block title
						sprintf( __( 'Kubio %s block', 'kubio' ), blockTitle )
					}
					description={ __(
						'This template part is built with Kubio. Edit it visually in the Kubio editor.',
						'kubio'
					) }
				>
					{ kubioEditorURL && (
						<Button
							ref={ buttonRef }
							isPrimary
							className={
								'button button-hero kubio-template-part-button--in-editor'
							}
						>
							{ __( 'Edit with Kubio', 'kubio' ) }
						</Button>
					) }
				</BlockPlaceholder>
			</div>
		);
	}

	if ( isEntityAvailable && hasAlreadyRendered ) {
		return (
			<TagName { ...blockProps }>
				<Warning>
					{ __( 'Block cannot be rendered inside itself.', 'kubio' ) }
				</Warning>
			</TagName>
		);
	}

	const { children, ...innerBlocksProps } = innerBlocksPropsBase;

	return (
		<RecursionProvider>
			{ isSelected && (
				<TemplatePartAdvancedControls
					tagName={ tagName }
					setAttributes={ setAttributes }
					isEntityAvailable={ isEntityAvailable }
					templatePartId={ templatePartId }
					defaultWrapper={ defaultWrapper }
				/>
			) }
			<TagName { ...innerBlocksProps }>
				{ children }
				{ overlayProps.overlayModal }
				{ isPlaceholder && (
					<TemplatePartPlaceholder
						area={ attributes.area }
						clientId={ clientId }
						setAttributes={ setAttributes }
						blockArea={ blockArea }
					/>
				) }
				{ blocks.length === 0 &&
					( ( slug && ! theme ) || ( slug && isMissing ) ) &&
					isResolved && (
						<SmallPlaceholder
							message={
								<p>
									{ sprintf(
										/* translators: %s: Template part slug */
										__(
											'Template part has been deleted or is unavailable: %s',
											'kubio'
										),
										slug
									) }
								</p>
							}
						/>
					) }
				{ ! isPlaceholder && ! isResolved && <Spinner /> }
			</TagName>
		</RecursionProvider>
	);
} );

export default TemplatePartEdit;
