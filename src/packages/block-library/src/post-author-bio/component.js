import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { ElementsEnum } from './elements';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { properties } from './config';

const Component_ = ( props ) => {
	const { computed, StyledElements } = props;
	const { authorBio } = computed;

	return (
		<StyledElements.Text tag={ 'p' }>
			{ authorBio ? authorBio : properties.authorBio }
		</StyledElements.Text>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.TEXT ]: {},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const { context } = ownProps;
	const { postType, postId } = context;

	const { authorBio } = useSelect( ( select ) => {
		const { getEditedEntityRecord, getUser } = select( coreStore );
		const _authorId = getEditedEntityRecord(
			'postType',
			postType,
			postId
		)?.author;

		const author = getUser( _authorId );

		return {
			authorBio: author?.description,
		};
	}, [] );

	return {
		authorBio,
	};
};

const AuthorBioCompose = compose(
	withColibriData( useComputed ),
	withStyledElements( stylesMapper )
);

const Component = AuthorBioCompose( Component_ );

export { Component };
