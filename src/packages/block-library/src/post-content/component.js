/**
 * WordPress dependencies
 */
import { BlockPreviewNoIframe, LayoutPicker } from '@kubio/controls';
import { useShowRenderedPostContent } from '@kubio/core-hooks';
import { useBlockProps, Warning } from '@wordpress/block-editor';
import { Spinner } from '@wordpress/components';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { memo, RawHTML, useEffect, useRef, useState } from '@wordpress/element';
import { useEntityBlockEditor } from '@wordpress/core-data';
import { applyFilters } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { useNoRecursiveRenders } from '../common/template-part/recursive-renders';

const Content = compose(
	createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		return <WrappedComponent { ...ownProps } />;
	} ),
	memo
)( Content_ );

const ALLOWED_BLOCKS = [ NamesOfBlocks.SECTION ];

function Content_( { postType, postId, alignments } ) {
	const [ blocks, onInput, onChange ] = useEntityBlockEditor(
		'postType',
		postType,
		{ id: postId }
	);

	const allowedBlocks = postType === 'page' ? ALLOWED_BLOCKS : undefined;

	const props = useKubioInnerBlockProps(
		useBlockProps( { className: 'entry-content' } ),
		{
			value: blocks,
			onInput,
			onChange,
			__experimentalLayout: {
				type: 'default',
				// Find a way to inject this in the support flag code (hooks).
				alignments,
			},
			allowedBlocks,
			// renderAppender: false,
		}
	);

	return <div { ...props } />;
}

function Placeholder() {
	const blockProps = useBlockProps();
	return (
		<div { ...blockProps }>
			<div className="wp-block-post-content__placeholder">
				<span>
					{ __( 'This is a placeholder for post content.', 'kubio' ) }
				</span>
			</div>
		</div>
	);
}

function RecursionError() {
	const blockProps = useBlockProps();
	return (
		<div { ...blockProps }>
			<Warning>
				{ __( 'Block cannot be rendered inside itself.', 'kubio' ) }
			</Warning>
		</div>
	);
}

const PostContentBlocksPreview = ( { postType, postId } ) => {
	const [ blocks ] = useEntityBlockEditor( 'postType', postType, {
		id: postId,
	} );

	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<BlockPreviewNoIframe
				__experimentalLive={ true }
				blocks={ blocks }
			/>
		</div>
	);
};

const SERVER_RENDERED_STYLE = { pointerEvents: 'none' };
const SERVER_RENDERED_LOADING_STYLE = { pointerEvents: 'none', opacity: 0.5 };

// a new url ( e.g. a store setting changed ) is fetched once the changes stop for a moment
const SERVER_RENDERED_REFRESH_DELAY = 400;

/**
 * A page whose content is built on the server ( the WooCommerce shop: its products list, the page itself has no
 * blocks ): shown as the server renders it, read only. The other rendered pages are a preview of their blocks
 * ( PostContentBlocksPreview ).
 *
 * @param {Object} props
 * @param {string} props.url The page URL
 */
const PostContentServerRendered = ( { url } ) => {
	const blockProps = useBlockProps( { className: 'entry-content' } );
	const [ content, setContent ] = useState( null );
	const [ isLoading, setIsLoading ] = useState( true );
	const hasContent = useRef( false );

	useEffect( () => {
		let isMounted = true;
		setIsLoading( true );
		// the first time right away, then once the changes stop ( the content stays, dimmed, meanwhile )
		const timeout = setTimeout(
			() => {
				window
					.fetch(
						addQueryArgs( url, { '__kubio-rendered-content': 1 } ),
						{ credentials: 'same-origin' }
					)
					.then( ( response ) => response.json() )
					.then( ( response ) => {
						if ( isMounted ) {
							hasContent.current = true;
							setContent( response?.data?.content || '' );
							setIsLoading( false );
						}
					} )
					.catch( () => {
						if ( isMounted ) {
							setContent( ( current ) => current ?? '' );
							setIsLoading( false );
						}
					} );
			},
			hasContent.current ? SERVER_RENDERED_REFRESH_DELAY : 0
		);
		return () => {
			isMounted = false;
			clearTimeout( timeout );
		};
	}, [ url ] );

	return (
		<div { ...blockProps }>
			{ content === null ? (
				<Spinner />
			) : (
				// read only: its links, buttons and the sorting form would leave the page; a click selects the block
				<div
					style={
						isLoading
							? SERVER_RENDERED_LOADING_STYLE
							: SERVER_RENDERED_STYLE
					}
				>
					<RawHTML>{ content }</RawHTML>
				</div>
			) }
		</div>
	);
};

const PostContentComponent = ( {
	context: { postId: contextPostId, postType: contextPostType },
	attributes,
	clientId,
} ) => {
	const { layout = {} } = attributes;
	const [ hasAlreadyRendered, RecursionProvider ] =
		useNoRecursiveRenders( contextPostId );
	const showRenderedContent = useShowRenderedPostContent(
		contextPostType,
		contextPostId
	);
	// the URL of a page built on the server ( the WooCommerce shop, a product ), from the integrations; it can carry
	// the site settings not saved yet for a preview ( a new URL is fetched again ). A select: the integrations read
	// the editor data ( e.g. the page the editor has open ), which may come after the first render
	const serverRenderedUrl = useSelect(
		( select ) =>
			showRenderedContent
				? applyFilters(
						'kubio.postContent.serverRenderedUrl',
						null,
						contextPostType,
						contextPostId,
						{
							siteEdits: select( 'core' ).getEntityRecordEdits(
								'root',
								'site'
							),
						}
				  )
				: null,
		[ showRenderedContent, contextPostType, contextPostId ]
	);

	if ( contextPostId && contextPostType && hasAlreadyRendered ) {
		return <RecursionError />;
	}

	if ( serverRenderedUrl ) {
		return <PostContentServerRendered url={ serverRenderedUrl } />;
	}

	if ( showRenderedContent ) {
		return (
			<PostContentBlocksPreview
				postType={ contextPostType }
				postId={ contextPostId }
			/>
		);
	}

	return (
		<RecursionProvider>
			{ contextPostId && contextPostType ? (
				<>
					<Content
						postType={ contextPostType }
						postId={ contextPostId }
						layout={ layout }
					/>
					<LayoutPicker
						postType={ contextPostType }
						postId={ contextPostId }
						clientId={ clientId }
					/>
				</>
			) : (
				<Placeholder />
			) }
		</RecursionProvider>
	);
};

export { PostContentComponent };
