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
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useInheritedTextAlign } from '@kubio/global-data';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { mobile } from '@wordpress/icons';
import { useBackgroundAndBorderComputed } from '../../icon/inspector/style/background-and-border';
import { useIconComputed } from '../../icon/inspector/style/icon';
import { inspectorMenuIdentifier } from '../components/inspector-menu-identifier';
import { OffScreenOptions } from '../inspector/content/offscreen-options';
import { ElementsEnum } from './elements';

const stateValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
};

const stateOptions = [
	{ value: stateValues.NORMAL, label: __( 'Normal', 'kubio' ) },
	{ value: stateValues.HOVER, label: __( 'Hover', 'kubio' ) },
];

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.ICON,
};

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

const useComputed = ( dataHelper ) => {
	const ownProps = { styledElement: ElementsEnum.ICON };
	const iconComputed = useIconComputed( dataHelper, ownProps );
	const bgComputed = useBackgroundAndBorderComputed( dataHelper, ownProps );

	return { iconComputed, bgComputed };
};

const IconStyle = withComputedData( useComputed )( StyleContent );

const OffscreenOptionsPopover_ = ( {
	menuId,
	menuLocation,
	menuClientId,
	menuItemsClientId,
	menuName,
	offscreenClientId,
} ) => {
	if ( ! offscreenClientId ) {
		return null;
	}

	return (
		<ToolbarPopover
			icon={ mobile }
			label={ __( 'Offscreen options', 'kubio' ) }
		>
			<DataHelperContextFromClientId clientId={ offscreenClientId }>
				<OffScreenOptions
					menuId={ menuId }
					location={ menuLocation }
					menuClientId={ menuClientId }
					menuItemsClientId={ menuItemsClientId }
					menuName={ menuName }
					clientId={ offscreenClientId }
					withPanel={ false }
				/>
			</DataHelperContextFromClientId>
		</ToolbarPopover>
	);
};

// the offscreen panel options of the menu holding `clientId` ( the menu button and the offscreen content toolbars )
export const OffscreenOptionsPopover = inspectorMenuIdentifier(
	OffscreenOptionsPopover_
);

export const Toolbar = toolbarFactory( ( { dataHelper, clientId, name } ) => {
	const defaultTextAlign = useInheritedTextAlign();

	const { DIRECTIONS, TYPES } = ToolbarAlignControlWithPath;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path="textAlign"
					defaultValue={ defaultTextAlign }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.ALIGN }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
			</ToolbarRegion>
			{ /* the toggle icon is what the block is: first, like the heading level */ }
			<ToolbarRegion name="type">
				<ToolbarIconControlWithPath
					path={ 'icon' }
					type={ WithDataPathTypes.ATTRIBUTE }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<OffscreenOptionsPopover clientId={ clientId } name={ name } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<IconStyle dataHelper={ dataHelper } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
