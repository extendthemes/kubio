import { LinkWrapper } from '@kubio/controls';
import {
	BackgroundOverlay,
	withColibriData,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { ElementsEnum } from './elements';
import { useComputed } from './hooks/use-computed';

const Component = ( { StyledElements, computed } ) => {
	const {
		caption,
		captionEnabled,
		link,
		showFrameImage,
		overlayEnabled,
		overlayBackground,
	} = computed;

	return (
		<StyledElements.Outer>
			<StyledElements.CaptionContainer>
				<LinkWrapper link={ link }>
					<StyledElements.FrameContainer>
						{ overlayEnabled && (
							<StyledElements.Overlay>
								<BackgroundOverlay
									value={ overlayBackground }
								/>
							</StyledElements.Overlay>
						) }
						<StyledElements.Image />
						{ showFrameImage && <StyledElements.FrameImage /> }
					</StyledElements.FrameContainer>
				</LinkWrapper>
				<StyledElements.Caption
					shouldRender={ captionEnabled }
					dangerouslySetInnerHTML={ { __html: caption } }
				></StyledElements.Caption>
			</StyledElements.CaptionContainer>
		</StyledElements.Outer>
	);
};

const stylesMapper = ( { computed } ) => {
	const { alt, sizeSlug, frameType } = computed;

	return {
		[ ElementsEnum.OUTER ]: {
			className: () => {
				return {
					[ `size-${ sizeSlug }` ]: sizeSlug,
				};
			},
		},
		[ ElementsEnum.IMAGE ]: {
			src: computed?.url,
			alt,
		},
		[ ElementsEnum.FRAME_IMAGE ]: {
			className: () => {
				return {
					[ `frame-type-${ frameType }` ]: frameType,
				};
			},
		},
	};
};

const ImageCompose = compose(
	withColibriData( useComputed ),
	withStyledElements( stylesMapper )
);

const Image = ImageCompose( Component );
export { Component, useComputed, stylesMapper, Image };
