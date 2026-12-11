import { __ } from '@wordpress/i18n';
import {
	ColorWithPath,
	HorizontalTextAlignControlWithPath,
	SeparatorHorizontalLine,
	ToggleControlWithPath,
	VerticalAlignControlWithPath,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	ToggleGroupWithPath,
	TooltipWrapper,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { properties } from '../../config';

export const containerOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.CONTAINER,
};

export const imageOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.IMAGE,
};

// the link to the post, shared by the inspector and the toolbar
export const AddLinkControl = () => (
	<TooltipWrapper
		rightPosition={ '55px' }
		text={ __( 'Post link will be added to featured image', 'kubio' ) }
	>
		<ToggleControlWithPath
			label={ __( 'Add link', 'kubio' ) }
			type={ WithDataPathTypes.ATTRIBUTE }
			path="addLink"
		/>
	</TooltipWrapper>
);

const Panel = ( { computed } ) => {
	const { isNaturalSize, aspectRatio, showPlaceholder } = computed;

	return (
		<>
			<KubioPanelBody
				title={ __( 'Featured image properties', 'kubio' ) }
			>
				<ToggleControlWithPath
					label={ __( 'Show image placeholder', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="showPlaceholder"
				/>
				{ showPlaceholder && (
					<ColorWithPath
						label={
							// translators: the colour of the placeholder shown when the post has no featured image, not a placeholder text colour
							__( 'Placeholder color', 'kubio' )
						}
						path={ 'background.color' }
						{ ...containerOptions }
					/>
				) }
				<SeparatorHorizontalLine />
				<ToggleGroupWithPath
					label={ __( 'Image size', 'kubio' ) }
					path="object.fit"
					options={ properties.imageSize.options }
					media="desktop"
					{ ...imageOptions }
				/>

				{ ! isNaturalSize && (
					<>
						<SelectControlWithPath
							options={ properties.aspectRatioOptions }
							label={ __( 'Aspect ratio', 'kubio' ) }
							type={ WithDataPathTypes.PROP }
							path="aspectRatio"
						/>

						{ aspectRatio === 'custom' && (
							<RangeWithUnitWithPath
								label={ __( 'Image height', 'kubio' ) }
								path={ 'height' }
								max={ 1000 }
								{ ...containerOptions }
							/>
						) }

						<SelectControlWithPath
							label={ __( 'Image position', 'kubio' ) }
							path="object.position"
							options={ properties.imagePosition.options }
							{ ...imageOptions }
						/>
					</>
				) }
				<SeparatorHorizontalLine />

				<AddLinkControl />

				<HorizontalTextAlignControlWithPath
					label={ __( 'Horizontal align', 'kubio' ) }
					path="textAlign"
					{ ...containerOptions }
				/>
				<VerticalAlignControlWithPath
					path="verticalAlign"
					label={ __( 'Content vertical position', 'kubio' ) }
					type={ WithDataPathTypes.PROP }
				/>
			</KubioPanelBody>
		</>
	);
};

export const useComputed = ( dataHelper ) => {
	const imageSize = dataHelper.getStyle( 'object.fit', null, {
		styledComponent: ElementsEnum.IMAGE,
	} );

	const isNaturalSize = imageSize === properties.imageSize.values.FILL;
	return {
		isNaturalSize,
		aspectRatio: dataHelper.getProp( 'aspectRatio' ),
		showPlaceholder: dataHelper.getAttribute( 'showPlaceholder' ),
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
