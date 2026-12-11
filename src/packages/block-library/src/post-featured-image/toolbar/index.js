import {
	BordersAndRadiusWithPath,
	BoxShadowWithPath,
	ColorWithPath,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	ToggleControlWithPath,
	ToggleGroupWithPath,
	toolbarFactory,
	ToolbarAlignControl,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { useInheritedTextAlign } from '@kubio/global-data';
import { ElementsEnum } from '../elements';
import { image, link } from '@wordpress/icons';
import { styleBrushIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import { ToolbarButton } from '@wordpress/components';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import {
	containerOptions,
	imageOptions,
	useComputed,
} from '../inspector/content/post-featured-image-properties';
import { properties } from '../config';

const ImageToolbar = compose(
	toolbarFactory,
	withComputedData( useComputed )
)( ( { dataHelper, computed } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const value = dataHelper.getAttribute( 'align', defaultTextAlign );
	const { isNaturalSize, aspectRatio, showPlaceholder } = computed;
	const addLink = !! dataHelper.getAttribute( 'addLink' );

	const onChange = ( newAlign ) => {
		const align = newAlign ? newAlign : 'none';

		dataHelper.setAttribute( 'align', align );
		dataHelper.setStyle( 'textAlign', align, {
			styledComponent: ElementsEnum.OUTER,
		} );
	};

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControl
					value={ value }
					onChange={ onChange }
					alignType={ ToolbarAlignControl.TYPES.CONTAINER }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Image', 'kubio' ) }
					icon={ image }
					classNameBase="kubio-post-featured-image-toolbar"
				>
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
				</ToolbarPopover>
				{ /* the "Add link" switch of the inspector, as a toggle: the image links to its post */ }
				<ToolbarButton
					icon={ link }
					label={ __( 'Link to post', 'kubio' ) }
					isPressed={ addLink }
					onClick={ () =>
						dataHelper.setAttribute( 'addLink', ! addLink )
					}
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarPopover
					label={ __( 'Style', 'kubio' ) }
					icon={ styleBrushIcon }
					classNameBase="kubio-post-featured-style-toolbar"
				>
					<BordersAndRadiusWithPath
						path={ 'border' }
						{ ...containerOptions }
					/>
					<BoxShadowWithPath
						path={ 'boxShadow' }
						{ ...containerOptions }
					/>
				</ToolbarPopover>
			</ToolbarRegion>
		</>
	);
} );
export { ImageToolbar };
