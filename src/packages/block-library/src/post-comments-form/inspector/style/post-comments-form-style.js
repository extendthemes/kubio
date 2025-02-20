import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	BordersAndRadiusWithPath,
	ColorWithPath,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	ToggleGroup,
	BoxShadowWithPath,
	BoxUnitValueControlWithPath,
	HorizontalTextAlignControlWithPath,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { useState } from '@wordpress/element';

const inputProps = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.COMMENT_FORM_INPUTS,
};

const titleProps = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.COMMENT_FORM_TITLE,
};

const labelsProps = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.COMMENT_FORM_LABELS,
};

const buttonProps = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.COMMENT_FORM_BUTTON,
};

const Panel = () => {
	const pickerValues = {
		NORMAL: 'normal',
		HOVER: 'hover',
	};

	const pickerOptions = [
		{ value: pickerValues.NORMAL, label: __( 'Normal', 'kubio' ) },
		{ value: pickerValues.HOVER, label: __( 'Hover', 'kubio' ) },
	];

	const [ state, setState ] = useState( pickerValues.NORMAL );

	return (
		<>
			<PanelBody title={ __( 'Form', 'kubio' ) } initialOpen={ true }>
				<ColorWithPath
					label={ __( 'Background color', 'kubio' ) }
					path={ 'background.color' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.COMMENT_FORM_CONTAINER }
				/>

				<SeparatorHorizontalLine />

				<ColorWithPath
					label={ __( 'Title color', 'kubio' ) }
					path={ 'typography.color' }
					{ ...titleProps }
				/>

				<TypographyControlPopupWithPath
					label={ __( 'Title typography', 'kubio' ) }
					path={ 'typography' }
					{ ...titleProps }
				/>
			</PanelBody>

			<PanelBody title={ __( 'Fields', 'kubio' ) } initialOpen={ false }>
				<ColorWithPath
					label={ __( 'Label color', 'kubio' ) }
					path={ 'typography.color' }
					{ ...labelsProps }
				/>

				<TypographyControlPopupWithPath
					label={ __( 'Label typography', 'kubio' ) }
					path={ 'typography' }
					{ ...labelsProps }
				/>

				<SeparatorHorizontalLine />

				<ColorWithPath
					label={ __( 'Input background color', 'kubio' ) }
					path={ 'background.color' }
					{ ...inputProps }
				/>

				<ColorWithPath
					label={ __( 'Input text color', 'kubio' ) }
					path={ 'typography.color' }
					{ ...inputProps }
				/>

				<TypographyControlPopupWithPath
					label={ __( 'Input typography', 'kubio' ) }
					path={ 'typography' }
					{ ...inputProps }
				/>

				<SeparatorHorizontalLine />

				<BordersAndRadiusWithPath path={ 'border' } { ...inputProps } />
			</PanelBody>

			<PanelBody
				title={ __( 'Submit button', 'kubio' ) }
				initialOpen={ false }
			>
				<ToggleGroup
					options={ pickerOptions }
					value={ state }
					onChange={ ( nextState ) => setState( nextState ) }
				/>
				<ColorWithPath
					label={ __( 'Background', 'kubio' ) }
					path={ 'background.color' }
					state={ state }
					{ ...buttonProps }
				/>
				<ColorWithPath
					label={ __( 'Text color', 'kubio' ) }
					path={ 'typography.color' }
					state={ state }
					{ ...buttonProps }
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
					{ ...buttonProps }
				/>

				<SeparatorHorizontalLine />

				<TypographyControlPopupWithPath
					label={ __( 'Typography', 'kubio' ) }
					path={ 'typography' }
					{ ...buttonProps }
				/>

				<SeparatorHorizontalLine />

				<BoxUnitValueControlWithPath
					label={ __( 'Padding', 'kubio' ) }
					path={ 'padding' }
					{ ...buttonProps }
				/>

				<BordersAndRadiusWithPath
					path={ 'border' }
					{ ...buttonProps }
					withColor={ false }
				/>

				<SeparatorHorizontalLine />

				<BoxShadowWithPath path={ 'boxShadow' } { ...buttonProps } />

				<SeparatorHorizontalLine />

				<HorizontalTextAlignControlWithPath
					label={ __( 'Button align', 'kubio' ) }
					path="textAlign"
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.COMMENT_FORM_BUTTON_WRAPPER }
				/>
			</PanelBody>
		</>
	);
};

export default Panel;
