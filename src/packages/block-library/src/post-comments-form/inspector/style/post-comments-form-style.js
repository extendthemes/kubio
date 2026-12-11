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
	KubioPanelBody,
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

const pickerValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
};

const pickerOptions = [
	{ value: pickerValues.NORMAL, label: __( 'Normal', 'kubio' ) },
	{ value: pickerValues.HOVER, label: __( 'Hover', 'kubio' ) },
];

// the parts of the style panel, in the settings panels and the toolbar Style tabs ( colorsOnly: the toolbar keeps the
// colors, the typography, borders and spacing stay in the settings panel )

export const CommentsFormStyleControls = ( {
	withPanel = true,
	colorsOnly = false,
} ) => {
	const content = (
		<>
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

			{ ! colorsOnly && (
				<TypographyControlPopupWithPath
					label={ __( 'Title typography', 'kubio' ) }
					path={ 'typography' }
					{ ...titleProps }
				/>
			) }
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody title={ __( 'Form', 'kubio' ) } initialOpen={ true }>
			{ content }
		</KubioPanelBody>
	);
};

export const CommentsFieldsStyleControls = ( {
	withPanel = true,
	colorsOnly = false,
} ) => {
	const content = (
		<>
			<ColorWithPath
				label={ __( 'Label color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...labelsProps }
			/>

			{ ! colorsOnly && (
				<TypographyControlPopupWithPath
					label={ __( 'Label typography', 'kubio' ) }
					path={ 'typography' }
					{ ...labelsProps }
				/>
			) }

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

			{ ! colorsOnly && (
				<>
					<TypographyControlPopupWithPath
						label={ __( 'Input typography', 'kubio' ) }
						path={ 'typography' }
						{ ...inputProps }
					/>

					<SeparatorHorizontalLine />

					<BordersAndRadiusWithPath
						path={ 'border' }
						{ ...inputProps }
					/>
				</>
			) }
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody title={ __( 'Fields', 'kubio' ) } initialOpen={ false }>
			{ content }
		</KubioPanelBody>
	);
};

// the button align is in the toolbar Align, outside the style
export const CommentsButtonAlignControl = ( { label } ) => (
	<HorizontalTextAlignControlWithPath
		label={ label }
		path="textAlign"
		type={ WithDataPathTypes.STYLE }
		style={ ElementsEnum.COMMENT_FORM_BUTTON_WRAPPER }
	/>
);

export const CommentsButtonStyleControls = ( {
	withPanel = true,
	colorsOnly = false,
} ) => {
	const [ state, setState ] = useState( pickerValues.NORMAL );

	const content = (
		<>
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

			{ ! colorsOnly && (
				<>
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

					<BoxShadowWithPath
						path={ 'boxShadow' }
						{ ...buttonProps }
					/>

					<SeparatorHorizontalLine />

					<CommentsButtonAlignControl
						label={ __( 'Button align', 'kubio' ) }
					/>
				</>
			) }
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody
			title={ __( 'Submit button', 'kubio' ) }
			initialOpen={ false }
		>
			{ content }
		</KubioPanelBody>
	);
};

const Panel = () => (
	<>
		<CommentsFormStyleControls />
		<CommentsFieldsStyleControls />
		<CommentsButtonStyleControls />
	</>
);

export default Panel;
