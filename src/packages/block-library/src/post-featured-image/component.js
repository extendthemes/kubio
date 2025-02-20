import { ElementsEnum } from './elements';
import { compose } from '@wordpress/compose';
import {
	normalizeTemplateLock,
	withColibriData,
	withContainerBase,
	withEdit,
	withStyledElements,
} from '@kubio/core';
import { useEntityProp } from '@wordpress/core-data';
import { useSelect, withSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { properties, getAspectRatioClass } from './config';
import { FlexAlign } from '@kubio/style-manager';

const Component = ( props ) => {
	const { computed, StyledElements } = props;

	const { hasImage, featuredImageUrl } = computed;

	let image;
	const url = featuredImageUrl
		? featuredImageUrl
		: properties.defaultImageUrl;
	if ( hasImage ) {
		image = <StyledElements.Image src={ url } />;
	}

	const templateLock = normalizeTemplateLock(
		props.dataHelper.getAttribute( 'templateLock', false )
	);

	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			templateLock,
		}
	);

	return (
		<StyledElements.Container>
			{ image }
			<StyledElements.Inner>
				<StyledElements.Align { ...innerBlocksProps } />
			</StyledElements.Inner>
		</StyledElements.Container>
	);
};
const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.CONTAINER ]: {
			className: () => {
				const { isNaturalSize, hasImage, aspectRatio } = computed;
				let classes = [];
				if ( isNaturalSize ) {
					classes.push( 'kubio-post-featured-image--natural-size' );
				} else {
					classes = classes.concat(
						getAspectRatioClass( aspectRatio )
					);
				}
				if ( hasImage ) {
					classes.push( 'kubio-post-featured-image--has-image' );
				}

				return classes;
			},
		},
		[ ElementsEnum.ALIGN ]: {
			className: () => {
				const { verticalAlignByMedia } = computed;
				return FlexAlign.getVAlignClasses( verticalAlignByMedia, {
					self: true,
				} );
			},
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const { context } = ownProps;
	const { postId, postType } = context;
	const showPlaceholder = dataHelper.getAttribute( 'showPlaceholder' );
	const imageSize = dataHelper.getStyle( 'object.fit', null, {
		styledComponent: ElementsEnum.IMAGE,
	} );

	const isNaturalSize = imageSize === properties.imageSize.values.FILL;

	const [ featuredImage ] = useEntityProp(
		'postType',
		postType,
		'featured_media',
		postId
	);
	const media = useSelect(
		( select ) =>
			featuredImage && select( 'core' ).getMedia( featuredImage ),
		[ featuredImage ]
	);
	const featuredImageUrl = media?.source_url;

	const hasImage =
		featuredImageUrl || ( ! featuredImageUrl && ! showPlaceholder );

	return {
		showPlaceholder,
		isNaturalSize,
		featuredImageUrl,
		hasImage,
		verticalAlignByMedia: dataHelper.getPropByMedia( 'verticalAlign' ),
		aspectRatio: dataHelper.getProp( 'aspectRatio' ),
	};
};

const PostTitleCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper ),
	withContainerBase()
);

const PostFeaturedImage = PostTitleCompose( Component );

export { PostFeaturedImage };
