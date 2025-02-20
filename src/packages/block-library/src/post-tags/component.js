import { useEntityProp } from '@wordpress/core-data';
import { __ } from '@wordpress/i18n';
import { Warning } from '@wordpress/block-editor';
import { ElementsEnum } from './elements';
import { compose } from '@wordpress/compose';
import { withColibriData, withStyledElements } from '@kubio/core';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';

const Component = ( props ) => {
	const { computed, StyledElements, context } = props;
	const { placeholder } = computed;
	const [ tags ] = useEntityProp(
		'postType',
		context.postType,
		'tags',
		context.postId
	);

	const containerRef = useRef();

	const tagLinks = useSelect(
		( select ) => {
			const { getEntityRecord } = select( 'core' );
			let loaded = true;

			const links = tags?.map( ( tagId ) => {
				const tag = getEntityRecord( 'taxonomy', 'post_tag', tagId );
				if ( ! tag ) {
					return ( loaded = false );
				}
				return tag;
			} );

			return loaded && links;
		},
		[ tags ]
	);

	const onClick = ( event ) => {
		if ( event.target.tagName.toLowerCase() === 'a' ) {
			event.preventDefault();
			event.stopPropagation();
		}
	};

	useEffect( () => {
		containerRef.current?.addEventListener( 'click', onClick );
		return () =>
			containerRef.current?.removeEventListener( 'click', onClick );
	}, [] );

	let display;
	if ( ! context.postType || ! context.postId ) {
		display = (
			<Warning>
				{ __(
					'Post tags block: No post found for this block.',
					'kubio'
				) }
			</Warning>
		);
	}

	let content = display;

	if ( ! display ) {
		content =
			! tagLinks || tagLinks.length === 0 ? (
				<StyledElements.Placeholder>
					{ placeholder }
				</StyledElements.Placeholder>
			) : (
				tagLinks?.map( ( el ) => (
					<a key={ el.name } href={ el.link }>
						{ el.name }
					</a>
				) )
			);
	}

	return (
		<StyledElements.Container ref={ containerRef }>
			{ content }
		</StyledElements.Container>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.CONTAINER ]: {},
		[ ElementsEnum.LINK ]: {},
		[ ElementsEnum.PLACEHOLDER ]: {},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const placeholder = dataHelper.getAttribute( 'placeholder' );
	return { placeholder };
};

const PostTagsCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper )
);

const PostTags = PostTagsCompose( Component );
const PostTagsSave = PostTagsCompose( Component );

export { PostTags, PostTagsSave };
