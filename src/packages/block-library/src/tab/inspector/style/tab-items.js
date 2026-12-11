import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../blocks/tab/elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	BordersAndRadiusWithPath,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	ToggleGroup,
	GradientColorPickerWithPath,
	HorizontalTextAlignControlWithPath,
	HorizontalFlexAlignControlWithPath,
	RangeWithUnitWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { useState } from '@wordpress/element';
import { properties } from '../../config';

const TabIconControls = ( { spacingLabel = __( 'Icon indent', 'kubio' ) } ) => {
	return (
		<>
			<RangeWithUnitWithPath
				label={ spacingLabel }
				max={ 50 }
				path={ 'margin.left' }
				style={ ElementsEnum.TAB_ITEM_TEXT }
				type={ WithDataPathTypes.STYLE }
			/>
			<RangeWithUnitWithPath
				label={ __( 'Icon size', 'kubio' ) }
				max={ 30 }
				path={ 'size' }
				style={ ElementsEnum.ICONS }
				type={ WithDataPathTypes.STYLE }
			/>
		</>
	);
};

const TabHeadAlignControl_ = ( { computed, label } ) => {
	const { typeVertical, typeHorizontal, showHorizontalTabsBarAlign } =
		computed;

	return (
		<>
			{ typeHorizontal && showHorizontalTabsBarAlign && (
				<HorizontalFlexAlignControlWithPath
					label={ label || __( 'Horizontal align', 'kubio' ) }
					path="justifyContent"
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.TAB_BAR_HORIZONTAL }
				/>
			) }
			{ ( typeVertical || ! showHorizontalTabsBarAlign ) && (
				<HorizontalTextAlignControlWithPath
					label={ label || __( 'Text align', 'kubio' ) }
					path="justifyContent"
					type={ WithDataPathTypes.STYLE }
					style={
						typeVertical
							? ElementsEnum.TAB_ITEM_VERTICAL
							: ElementsEnum.TAB_ITEM_HORIZONTAL
					}
					useContentAlignIcons={ false }
					useHorizontalAlignFlexOptions
				/>
			) }
		</>
	);
};

const useHeadAlignComputed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout', 'horizontal' );

	const layoutValues = properties.layout.values;
	const typeVertical = layout === layoutValues.VERTICAL;
	const typeHorizontal = layout === layoutValues.HORIZONTAL;

	const itemsWidthValues = properties.tabsItemsWidth.values;
	const tabItemWidth = dataHelper.getPropInMedia(
		`tabItemsWidth.${ layout }`
	);
	const showHorizontalTabsBarAlign = tabItemWidth === itemsWidthValues.AUTO;

	return {
		typeVertical,
		typeHorizontal,
		showHorizontalTabsBarAlign,
	};
};

const TabHeadAlignControl =
	withComputedData( useHeadAlignComputed )( TabHeadAlignControl_ );

const Panel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TAB_ITEM,
	};

	const { currentState, setCurrentState, showIcons } = computed;

	const currentStateMapped = currentState === 'normal' ? '' : currentState;
	return (
		<KubioPanelBody title={ __( 'Tab Items', 'kubio' ) }>
			<ToggleGroup
				label={ __( 'State', 'kubio' ) }
				options={ properties.tabsItemsStates.options }
				value={ currentState }
				onChange={ setCurrentState }
			/>

			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				state={ currentStateMapped }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Title color', 'kubio' ) }
				path={ 'typography.color' }
				state={ currentStateMapped }
				{ ...commonOptions }
			/>

			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				state={ currentStateMapped }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
				nodeType={ 'a' }
			/>

			{ showIcons && <TabIconControls /> }

			<TabHeadAlignControl />
			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const [ currentState, setCurrentState ] = useState(
		properties.tabsItemsStates.values.NORMAL
	);
	return {
		currentState,
		setCurrentState,
		showIcons: dataHelper.getProp( 'icons.show' ),
	};
};

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
export { TabIconControls, TabHeadAlignControl };
