import { __ } from '@wordpress/i18n';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	TypographyControlPopupWithPath,
	ColorWithPath,
	RangeWithUnitWithPath,
	BordersAndRadiusWithPath,
	ToggleGroup,
	SeparatorHorizontalLine,
	KubioPanelBody,
} from '@kubio/controls';
import { ElementsEnum } from '../../elements';
import { useState } from '@wordpress/element';

const Panel_ = ( { computed: { buttonType }, withPanel = true } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.BUTTON,
	};
	const iconOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.ICON,
	};
	const pickerValues = {
		NORMAL: 'normal',
		HOVER: 'hover',
	};
	const [ state, setState ] = useState( pickerValues.NORMAL );
	const pickerOptions = [
		{ value: pickerValues.NORMAL, label: __( 'Normal', 'kubio' ) },
		{ value: pickerValues.HOVER, label: __( 'Hover', 'kubio' ) },
	];

	const content = (
		<>
			<ToggleGroup
				options={ pickerOptions }
				value={ state }
				onChange={ ( nextState ) => setState( nextState ) }
			/>
			{ 'icon' === buttonType && (
				<ColorWithPath
					label={ __( 'Icon color', 'kubio' ) }
					path={ 'fill' }
					{ ...iconOptions }
					state={ state }
				/>
			) }
			{ 'text' === buttonType && (
				<ColorWithPath
					label={ __( 'Text color', 'kubio' ) }
					path={ 'typography.color' }
					{ ...commonOptions }
					state={ state }
				/>
			) }
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
				state={ state }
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

			{ 'icon' === buttonType && (
				<RangeWithUnitWithPath
					label={ __( 'Icon size', 'kubio' ) }
					path={ 'size' }
					max={ 100 }
					capMax={ true }
					capMin={ true }
					{ ...iconOptions }
				/>
			) }
			<RangeWithUnitWithPath
				label={ __( 'Button width', 'kubio' ) }
				max={ 200 }
				path={ 'width' }
				{ ...commonOptions }
			/>
			<SeparatorHorizontalLine />

			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				withColor={ false }
			/>
			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				withLineHeight={ false }
				{ ...commonOptions }
			/>
		</>
	);

	// the toolbar Style popover shows it in a tab, without the panel
	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody title={ __( 'Button Style', 'kubio' ) }>
			{ content }
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout' );
	const buttonType = dataHelper.getProp( 'buttonType' );

	return {
		layout,
		buttonType,
	};
};
const Panel = withComputedData( useComputed )( Panel_ );

export default Panel;
