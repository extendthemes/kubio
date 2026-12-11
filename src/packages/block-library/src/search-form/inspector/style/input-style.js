import { __ } from '@wordpress/i18n';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	TypographyControlPopupWithPath,
	ColorIndicatorPopover,
	ColorWithPath,
	BordersAndRadiusWithPath,
	ToggleGroup,
	SeparatorHorizontalLine,
	KubioPanelBody,
} from '@kubio/controls';
import { useState } from '@wordpress/element';
import { ElementsEnum } from '../../elements';
import { useInheritedTypographyValue } from '@kubio/global-data';

const Panel_ = ( { dataHelper, withPanel = true } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.INPUT,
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

	const inputDefaultTypo = 'p';
	const defaultTextColors = {
		normal: useInheritedTypographyValue( inputDefaultTypo, 'color' ),
		hover: useInheritedTypographyValue( inputDefaultTypo, 'color' ),
	};

	const colorChange = ( event ) => {
		dataHelper.setStyle( 'color', event, {
			styledComponent: ElementsEnum.INPUT,
			state,
		} );
		dataHelper.setStyle( 'color', event, {
			styledComponent: ElementsEnum.PLACEHOLDER,
			state,
		} );
	};
	const colorReset = () => {
		dataHelper.setStyle(
			'color',
			{},
			{
				styledComponent: ElementsEnum.INPUT,
				unset: true,
				state,
			}
		);
		dataHelper.setStyle(
			'color',
			{},
			{
				styledComponent: ElementsEnum.PLACEHOLDER,
				unset: true,
				state,
			}
		);
	};
	const colorSettings = {
		value: dataHelper.getStyle( 'color', defaultTextColors[ state ], {
			styledComponent: ElementsEnum.INPUT,
			state,
		} ),
		onChange: colorChange,
		onReset: colorReset,
	};

	const content = (
		<>
			<ToggleGroup
				options={ pickerOptions }
				value={ state }
				onChange={ ( nextState ) => setState( nextState ) }
			/>
			<ColorIndicatorPopover
				label={ __( 'Text color', 'kubio' ) }
				state={ state }
				showReset={ true }
				{ ...colorSettings }
			/>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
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

			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...commonOptions }
				withColor={ false }
			/>
			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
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
		<KubioPanelBody title={ __( 'Input Style', 'kubio' ) }>
			{ content }
		</KubioPanelBody>
	);
};

const Panel = withComputedData()( Panel_ );
export default Panel;
