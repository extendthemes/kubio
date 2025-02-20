import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { ElementsEnum } from './elements';
import { LinkWrapper } from '@kubio/controls';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';

const Component_ = ( props ) => {
	const { computed, StyledElements } = props;
	const { authorName, link } = computed;

	return (
		<StyledElements.Outer>
			<LinkWrapper link={ link }>
				<StyledElements.Text tag={ 'p' }>
					{ authorName }
				</StyledElements.Text>
			</LinkWrapper>
		</StyledElements.Outer>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.OUTER ]: {},
		[ ElementsEnum.LINK ]: {},
		[ ElementsEnum.TEXT ]: {},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const { context } = ownProps;
	const { postType, postId } = context;

	const { authorName, authorLink } = useSelect( ( select ) => {
		const { getEditedEntityRecord, getUser } = select( coreStore );
		const _authorId = getEditedEntityRecord(
			'postType',
			postType,
			postId
		)?.author;

		const author = getUser( _authorId );
		return {
			authorName: author?.name,
			authorLink: author?.link,
		};
	}, [] );

	const newLink = {
		typeOpenLink: 'sameWindow',
		value: dataHelper.getAttribute( 'addLink' ) ? authorLink : '',
	};

	return {
		authorName,
		link: newLink,
	};
};

const AuthorNameCompose = compose(
	withColibriData( useComputed ),
	withStyledElements( stylesMapper )
);

const Component = AuthorNameCompose( Component_ );

export { Component };
