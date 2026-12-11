import { compose } from '@wordpress/compose';

import {
	useBlockElementProps,
	withCallbackOnEmptyInnerBlocks,
	withColibriDataAutoSave,
	withStyledElements,
} from '@kubio/core';
import { getBackendData } from '@kubio/utils';
import { Disabled } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { Fragment, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { generateUrl, getInternalUrlAttributes } from './computed';
import { getAspectRatioClass, properties } from './config';
import { ElementsEnum } from './elements';
import { PosterContentDefault } from './generators/inner-block-default';

const ALLOWED_BLOCKS = [
	NamesOfBlocks.ICON,
	NamesOfBlocks.BUTTON,
	NamesOfBlocks.BUTTON_GROUP,
];

const template = [ PosterContentDefault ];

const Component = ( props ) => {
	const { computed, StyledElements } = props;

	const {
		isInternal,
		displayAsPosterImage,
		displayAsLightbox,
		url,
		attributes,
		childIsSelected,
		posterImage,
	} = computed;

	const getInnerWrapper = () => {
		//make children not intractable when they are not selected. They should be selectable only from video panel
		if ( ! childIsSelected ) {
			return Disabled;
		}
		return Fragment;
	};
	const InnerWrapper = getInnerWrapper();

	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			renderAppender: false,
			templateLock: false,
			orientation: 'horizontal',
			allowedBlocks: ALLOWED_BLOCKS,
			template,
		}
	);

	const iframeURL = useMemo( () => {
		return addQueryArgs( getBackendData( 'ajax_url' ), {
			action: 'kubio_url_previewer',
			url,
			_wpnonce: getBackendData( 'kubio_ajax_nonce' ),
			empty_message: __( 'Please set a video URL.', 'kubio' ),
		} );
	}, [ url ] );

	const videoProps = useBlockElementProps( ElementsEnum.VIDEO );
	return (
		<StyledElements.Outer>
			<InnerWrapper>
				{ displayAsPosterImage && (
					<StyledElements.Poster { ...innerBlocksProps } />
				) }
				{ displayAsLightbox && (
					<StyledElements.Lightbox { ...innerBlocksProps } />
				) }
			</InnerWrapper>
			{ ! displayAsLightbox &&
				( isInternal ? (
					<div { ...videoProps }>
						<video
							className="h-video-main"
							{ ...attributes }
							src={ url }
							poster={ posterImage.url }
						/>
					</div>
				) : (
					<div { ...videoProps }>
						{ /* eslint-disable-next-line jsx-a11y/iframe-has-title */ }
						<iframe src={ iframeURL } className="h-video-main" />
					</div>
				) ) }
		</StyledElements.Outer>
	);
};
const editorStyleMapper = () => {
	return {
		[ ElementsEnum.VIDEO ]: {
			className: () => {
				return [ 'h-pointer-event-none' ];
			},
		},
	};
};
const stylesMapper = ( { computed } = {} ) => {
	const { posterImage } = computed;
	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				const { aspectRatio, displayAsLightbox } = computed;
				const classes = [];
				if ( ! displayAsLightbox ) {
					classes.push( getAspectRatioClass( aspectRatio ) );
				}
				return classes;
			},
		},
		[ ElementsEnum.POSTER ]: {
			className: () => {
				const sizeSlug = posterImage?.sizeSlug;
				return {
					[ `size-${ sizeSlug }` ]: sizeSlug,
				};
			},
			style: {
				backgroundImage: `url('${ posterImage?.url }')`,
			},
		},
	};
};

const useComputed = ( dataHelper ) => {
	const aspectRatio = dataHelper.getAttribute( 'aspectRatio' );
	const parametersNames = [
		'internalUrl',
		'youtubeUrl',
		'vimeoUrl',
		'videoCategory',
		'displayAs',
		'playerOptions',
	];
	let parameters = dataHelper.getAttributes( parametersNames );

	const { displayAs, videoCategory } = parameters;
	const displayAsValues = properties.videoDisplayAs.values;

	const displayAsVideo = displayAs === displayAsValues.VIDEO;
	const displayAsPosterImage = displayAs === displayAsValues.POSTER_IMAGE;
	const displayAsLightbox = displayAs === displayAsValues.ICON_WITH_LIGHTBOX;
	const isInternal =
		videoCategory === properties.videoCategory.values.INTERNAL;
	parameters = Object.assign( {}, parameters, {
		displayAsVideo,
		displayAsPosterImage,
		displayAsLightbox,
		isInternal,
	} );
	const url = generateUrl( parameters );
	const selectedBlockClientId = useSelect( ( select ) => {
		return select( 'core/block-editor' ).getSelectedBlockClientId();
	} );
	const childrenClientIds = dataHelper
		.withChildren()
		.map( ( childDataHelper ) => childDataHelper?.clientId );

	const childIsSelected = childrenClientIds.includes( selectedBlockClientId );

	return {
		displayAsVideo,
		displayAsPosterImage,
		displayAsLightbox,
		url,
		isInternal,
		aspectRatio,
		posterImage: dataHelper.getAttribute( 'posterImage' ),
		attributes: getInternalUrlAttributes( parameters ),
		childIsSelected,
	};
};

const onDeleteVideoChild = ( hooks, { dataHelper } ) => {
	const { selectBlock } = hooks;
	dataHelper.setAttribute( 'displayAs', 'video' );
	selectBlock( dataHelper?.clientId );
};

const VideoCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper, editorStyleMapper ),
	withCallbackOnEmptyInnerBlocks( onDeleteVideoChild )
);

const Video = VideoCompose( Component );

export { Video };
