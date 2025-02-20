import { useSelect } from '@wordpress/data';
import { composeWithKubioDataAndStyle } from '@kubio/core';
import { ElementsEnum } from './elements';
import { __ } from '@wordpress/i18n';

const Component = ( props ) => {
	const { StyledElements, context } = props;
	const { postId, postType } = context;
	const postTitle = useSelect(
		( select ) =>
			select( 'core' ).getEditedEntityRecord(
				'postType',
				postType,
				postId
			)?.title,
		[ postType, postId ]
	);
	return (
		<StyledElements.Link>
			<StyledElements.Container>
				{ postTitle || __( '(Post Title)', 'kubio' ) }
			</StyledElements.Container>
		</StyledElements.Link>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.CONTAINER ]: {
			className: 'kubio-post-title',
			tag: computed?.tagName || 'h2',
		},
	};
};

const computed = ( dataHelper ) => {
	const tagName = dataHelper.getAttribute( 'headingType' );
	return { tagName };
};

const PostTitle = composeWithKubioDataAndStyle(
	Component,
	computed,
	stylesMapper
);

export { PostTitle };
