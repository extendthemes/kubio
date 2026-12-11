import { STORE_KEY } from '@kubio/constants';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { onOpenTemplateGalleryWithParams } from '@kubio/utils';
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * The Structure panel of a template ( or a page ) without any block: a short message and the existing ways to start,
 * the Kubio Library ( a page design brings the header, the content and the footer ) and the blocks inserter.
 * Shown only once the editor is ready, so not while the content is still loading.
 */
const EmptyStructureArea = () => {
	const isReady = useGetGlobalSessionProp( 'ready', false );

	const { isEmpty, isTemplate } = useSelect( ( select ) => {
		const { getEditedPostType, getPage, isChangingPage } =
			select( STORE_KEY );
		const editedPostType = getEditedPostType?.();
		const pagePostType = getPage?.()?.context?.postType;

		return {
			isEmpty:
				! isChangingPage() &&
				editedPostType !== 'wp_template_part' &&
				! select( 'core/block-editor' ).getBlockCount(),
			isTemplate:
				editedPostType === 'wp_template' &&
				! [ 'page', 'post' ].includes( pagePostType ),
		};
	}, [] );

	const { setOpenInserter } = useDispatch( STORE_KEY );

	if ( ! isReady || ! isEmpty ) {
		return null;
	}

	// the Pages tab: a page design fills an empty template ( header, content and footer ) or page
	const openLibrary = () =>
		onOpenTemplateGalleryWithParams( { page: 'pages' } );

	// the blocks inserter at the root, like the Add button of the sidebar
	const openInserter = () => setOpenInserter( true, null );

	return (
		<div className="kubio-full-section kubio-empty-structure">
			<p className="kubio-section-list-empty kubio-empty-structure__message">
				{ isTemplate
					? __( 'This template has no content yet.', 'kubio' )
					: __( 'This page has no content yet.', 'kubio' ) }
			</p>
			<Button
				isPrimary
				onClick={ openLibrary }
				className="btn-primary kubio-sidebar-add-section-button kubio-empty-structure__library"
			>
				{ __( 'Open Kubio Library', 'kubio' ) }
			</Button>
			<Button
				variant="tertiary"
				onClick={ openInserter }
				className="kubio-empty-structure__add-blocks"
			>
				{ __( 'Add blocks', 'kubio' ) }
			</Button>
		</div>
	);
};

export { EmptyStructureArea };
