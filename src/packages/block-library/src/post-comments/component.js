import {
	ServerSideRender,
	withColibriData,
	withContainerBase,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import metadata from './block.json';
import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { computed, StyledElements, context, Background, attributes } = props;
	const { postId } = context;
	const {
		noCommentsTitle,
		oneCommentTitle,
		multipleComments,
		commentsDisabled,
		avatarSize,
	} = computed;

	return (
		<StyledElements.CommentsContainer>
			<Background />
			<ServerSideRender
				block={ metadata.name }
				urlQueryArgs={ { post_id: postId } }
				attributes={ {
					noCommentsTitle,
					oneCommentTitle,
					multipleComments,
					commentsDisabled,
					avatarSize,
					kubio: {
						migrations: attributes?.kubio?.migrations || [],
					},
				} }
			/>
		</StyledElements.CommentsContainer>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.COMMENTS_CONTAINER ]: {
			className: 'kubio-post-comments-container',
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	return {
		noCommentsTitle: dataHelper.getAttribute( 'noCommentsTitle' ),
		oneCommentTitle: dataHelper.getAttribute( 'oneCommentTitle' ),
		multipleComments: dataHelper.getAttribute( 'multipleComments' ),
		commentsDisabled: dataHelper.getAttribute( 'commentsDisabled' ),
		avatarSize: dataHelper.getAttribute( 'avatarSize' ),
		migrations: ownProps?.attributes?.kubio?.migrations,
	};
};

const PostCommentsCompose = compose(
	withColibriData( computed ),
	withContainerBase(),
	withStyledElements( stylesMapper )
);

const PostComments = PostCommentsCompose( Component );
const PostCommentsSave = PostCommentsCompose( Component );

export { PostComments, PostCommentsSave };
