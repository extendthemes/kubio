import { withColibriData, withStyledElements } from '@kubio/core';
import { Warning } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { Fragment, useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { uniq } from 'lodash';
import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { computed, StyledElements, context } = props;
	const { separator, placeholder } = computed;
	const [ categories ] = useEntityProp(
		'postType',
		context.postType,
		'categories',
		context.postId
	);
	const containerRef = useRef();

	const categoriesLinks = useSelect(
		( select ) => {
			const { getEntityRecords } = select( 'core' );
			return getEntityRecords( 'taxonomy', 'category', {
				include: uniq( categories ),
				per_page: -1,
			} );
		},
		[ categories ]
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
		display = __(
			'Post categories block: No post found for this block.',
			'kubio'
		);
	}

	let content = <Warning actions={ [] }>{ display }</Warning>;

	const hasCategories = categoriesLinks && categoriesLinks.length;

	if ( ! display ) {
		content = (
			<>
				{ hasCategories > 0 && (
					<StyledElements.Tags ref={ containerRef }>
						{ categoriesLinks?.map( ( el, index ) => (
							<Fragment key={ el.id }>
								<a href={ el.link }>{ el.name }</a>

								{ index < categoriesLinks.length - 1 &&
								separator ? (
									<span className="separator">
										{ separator }
									</span>
								) : (
									''
								) }
							</Fragment>
						) ) }
					</StyledElements.Tags>
				) }
				{ ! hasCategories && (
					<StyledElements.Placeholder>
						{ placeholder }
					</StyledElements.Placeholder>
				) }
			</>
		);
	}

	return (
		<StyledElements.Container ref={ containerRef }>
			{ content }
		</StyledElements.Container>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.CONTAINER ]: {
			className: 'kubio-post-categories-container',
		},
		[ ElementsEnum.PLACEHOLDER ]: {
			className: 'kubio-post-categories-placeholder',
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const separator = dataHelper.getAttribute( 'separator' );
	const placeholder = dataHelper.getAttribute( 'placeholder' );
	return { separator, placeholder };
};

const PostCategoriesCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper )
);

const PostCategories = PostCategoriesCompose( Component );
const PostCategoriesSave = PostCategoriesCompose( Component );

export { PostCategories, PostCategoriesSave };
