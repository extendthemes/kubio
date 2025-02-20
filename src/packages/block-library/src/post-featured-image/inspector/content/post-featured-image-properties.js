import { Button, PanelBody, Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	ColorWithPath,
	HorizontalTextAlignControlWithPath,
	SeparatorHorizontalLine,
	ToggleControlWithPath,
	VerticalAlignControlWithPath,
	BackgroundUiUtils,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	ToggleGroupWithPath,
	TooltipWrapper,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { properties } from '../../config';
import { Icon, helpFilled, help } from '@wordpress/icons';

const Panel = ( { computed } ) => {
	const { isNaturalSize, aspectRatio, showPlaceholder } = computed;
	const imageOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.IMAGE,
	};

	const containerOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};
	return (
		<>
			<PanelBody title={ __( 'Featured image properties', 'kubio' ) }>
				<ToggleControlWithPath
					label={ __( 'Show image placeholder', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="showPlaceholder"
				/>
				{ showPlaceholder && (
					<ColorWithPath
						label={ __( 'Placeholder color', 'kubio' ) }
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

				<TooltipWrapper
					rightPosition={ '55px' }
					text={ __(
						'Post link will be added to featured image',
						'kubio'
					) }
				>
					<ToggleControlWithPath
						label={ __( 'Add link', 'kubio' ) }
						type={ WithDataPathTypes.ATTRIBUTE }
						path="addLink"
					/>
				</TooltipWrapper>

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
			</PanelBody>
		</>
	);
};

const useComputed = ( dataHelper ) => {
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
