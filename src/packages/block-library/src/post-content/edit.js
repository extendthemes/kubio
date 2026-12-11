import { useNoticeOnBlockRemove } from '@kubio/core';
import { BlockControls } from '@wordpress/block-editor';
import { Fragment } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { PostContentComponent } from './component';
import { Content } from './inspector/content';

/**
 * The post content toolbar: the controls the integrations add for the page it shows, through the
 * `kubio.postContent.toolbarControls` filter ( an array of toolbar controls; e.g. WooCommerce: its settings, on its
 * pages ).
 *
 * @param {Object} props
 * @param {string} props.postType The post type shown
 * @param {number} props.postId   The post shown
 * @param {string} props.clientId The post content block
 */
const PostContentToolbar = ( { postType, postId, clientId } ) => {
	const controls = applyFilters( 'kubio.postContent.toolbarControls', [], {
		postType,
		postId,
		clientId,
	} );
	if ( ! controls?.length ) {
		return null;
	}
	return (
		<BlockControls group="other">
			{ controls.map( ( control, index ) => (
				<Fragment key={ index }>{ control }</Fragment>
			) ) }
		</BlockControls>
	);
};

export default function PostContentEdit( props ) {
	const {
		context: { postId: contextPostId, postType: contextPostType },
	} = props;

	useNoticeOnBlockRemove(
		__(
			'You just deleted the Post Content block. Without a Post Content block the current template might not work across multiple pages',
			'kubio'
		)
	);

	if ( contextPostId && contextPostType ) {
		return (
			<>
				<Content />
				<PostContentToolbar
					postType={ contextPostType }
					postId={ contextPostId }
					clientId={ props.clientId }
				/>
				<PostContentComponent { ...props } />
			</>
		);
	}
	return <p>{ __( 'This is a placeholder for post content.', 'kubio' ) }</p>;
}
