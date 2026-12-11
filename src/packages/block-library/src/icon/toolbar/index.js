import {
	BordersAndRadiusWithPath,
	ColorWithPath,
	GradientColorPickerWithPath,
	RangeWithUnitControl,
	SeparatorHorizontalLine,
	ToggleGroup,
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarIconControlWithPath,
	ToolbarLinkControl,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useInheritedTextAlign } from '@kubio/global-data';
import { ElementsEnum } from '../elements';

import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { useBackgroundAndBorderComputed } from '../inspector/style/background-and-border';
import { useIconComputed } from '../inspector/style/icon';
import NamesOfBlocks from '../../blocks-list';

const stateValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
};

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.INNER,
};

const stateOptions = [
	{ value: stateValues.NORMAL, label: __( 'Normal', 'kubio' ) },
	{ value: stateValues.HOVER, label: __( 'Hover', 'kubio' ) },
];

const StyleContent = ( { computed } ) => {
	const [ state, setState ] = useState( stateValues.NORMAL );

	const { iconComputed, bgComputed } = computed;
	const { rotateZ, size: iconSize } = iconComputed;
	const { spacing } = bgComputed;

	return (
		<>
			<ToggleGroup
				options={ stateOptions }
				value={ state }
				onChange={ setState }
			/>
			<ColorWithPath
				label={ __( 'Icon color', 'kubio' ) }
				path={ 'fill' }
				{ ...commonOptions }
				state={ state }
			/>
			<GradientColorPickerWithPath
				label={ __( 'Icon background', 'kubio' ) }
				path={ 'background' }
				state={ state }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Border color', 'kubio' ) }
				path={ [
					'border.top.color',
					'border.bottom.color',
					'border.left.color',
					'border.right.color',
				] }
				state={ state }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />
			<RangeWithUnitControl
				label={ __( 'Icon size', 'kubio' ) }
				max={ 300 }
				min={ 0 }
				capMin={ true }
				{ ...iconSize }
			/>
			<RangeWithUnitControl
				label={ __( 'Icon rotate', 'kubio' ) }
				max={ 180 }
				min={ -180 }
				capMax={ true }
				capMin={ true }
				defaultUnit={ 'deg' }
				{ ...rotateZ }
			/>

			<RangeWithUnitControl
				label={ __( 'Spacing', 'kubio' ) }
				{ ...spacing }
			/>
			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				withColor={ false }
			/>
		</>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const iconComputed = useIconComputed( dataHelper, ownProps );
	const bgComputed = useBackgroundAndBorderComputed( dataHelper, ownProps );

	return { iconComputed, bgComputed };
};

export const IconStyle = withComputedData( useComputed )( StyleContent );
const { VIDEO } = NamesOfBlocks;

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const defaultTextAlign = useInheritedTextAlign();

	const { DIRECTIONS, TYPES } = ToolbarAlignControlWithPath;

	const showLinkControl = dataHelper.getParentBlockName() !== VIDEO;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path="textAlign"
					defaultValue={ defaultTextAlign }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.OUTER }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
			</ToolbarRegion>
			{ /* the icon is what the block is: first, like the heading level */ }
			<ToolbarRegion name="type">
				<ToolbarIconControlWithPath
					path={ 'name' }
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				{ showLinkControl && <ToolbarLinkControl /> }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<IconStyle dataHelper={ dataHelper } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
