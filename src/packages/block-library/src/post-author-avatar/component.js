import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { store as coreStore } from '@wordpress/core-data';
import { ElementsEnum } from './elements';
import { properties } from './config';

const Component_ = ( props ) => {
	const { StyledElements } = props;

	return (
		<StyledElements.Outer>
			<StyledElements.Image />
		</StyledElements.Outer>
	);
};

const stylesMapper = ( { computed } ) => {
	return {
		[ ElementsEnum.IMAGE ]: {
			src: computed?.url,
			srcSet: computed?.url2x,
		},
	};
};

const useComputed = ( dataHelper, ownProps ) => {
	const { context } = ownProps;
	const { postType, postId } = context;

	const avatarSize = dataHelper.getAttribute( 'avatarSize' );

	// select only the store's avatar_urls object ( a stable reference ); building the urls here
	// would return fresh values on every call ( useSelect "returned a different value" warnings )
	const authorAvatarUrls = useSelect(
		( select ) => {
			const { getEditedEntityRecord, getUser } = select( coreStore );
			const _authorId = getEditedEntityRecord(
				'postType',
				postType,
				postId
			)?.author;

			return getUser( _authorId )?.avatar_urls;
		},
		[ postType, postId ]
	);

	return useMemo( () => {
		const avatarUrls = authorAvatarUrls
			? Object.values( authorAvatarUrls )
			: null;

		const _url = ( u2X = false ) => {
			if ( avatarUrls ) {
				const avatarUrlsParts = avatarUrls[ 1 ].split( '?s=' );

				return avatarSize > 0
					? avatarUrlsParts[ 0 ] +
							'?s=' +
							( u2X ? avatarSize * 2 : avatarSize ) +
							avatarUrlsParts[ 1 ].slice( 2 ) +
							( u2X ? ' 2x' : '' )
					: null;
			}
			return properties.defaultAvataImageUrl + ( u2X ? ' 2x' : '' );
		};

		return {
			url: _url(),
			url2x: _url( true ),
		};
	}, [ authorAvatarUrls, avatarSize ] );
};

const AuthorAvatarCompose = compose(
	withColibriData( useComputed ),
	withStyledElements( stylesMapper )
);

const PostAuthorAvatar = AuthorAvatarCompose( Component_ );

export { PostAuthorAvatar };
