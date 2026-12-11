import {
	ColorWithPath,
	RangeWithUnitWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { compose } from '@wordpress/compose';
import { withColibriDataAutoSave, WithDataPathTypes } from '@kubio/core';

import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';

const buttonStates = [
	{ label: __( 'Normal', 'kubio' ), value: 'normal' },
	{ label: __( 'Hover', 'kubio' ), value: 'hover' },
	{ label: __( 'Active', 'kubio' ), value: 'active' },
];

const buttonsGeneralOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.GENERAL,
};

export const PaginationNumbersStyleControls = ( {
	showTypographyControl = true,
} ) => {
	const [ currentButtonState, setCurrentButtonState ] = useState( 'normal' );

	const buttonOptions = useMemo( () => {
		const styledComponent =
			currentButtonState === 'active'
				? ElementsEnum.CURRENT_PAGE
				: ElementsEnum.PAGE_NUMBERS;

		const styledState =
			currentButtonState === 'active' ? 'normal' : currentButtonState;

		return {
			type: WithDataPathTypes.STYLE,
			style: styledComponent,
			state: styledState,
		};
	}, [ currentButtonState ] );

	return (
		<>
			{ showTypographyControl && (
				<>
					<TypographyControlPopupWithPath
						path={ 'typography' }
						{ ...buttonsGeneralOptions }
					/>
					<SeparatorHorizontalLine />
				</>
			) }

			<ToggleGroup
				options={ buttonStates }
				value={ currentButtonState }
				onChange={ setCurrentButtonState }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...buttonOptions }
			/>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...buttonOptions }
			/>

			<SeparatorHorizontalLine />

			<RangeWithUnitWithPath
				label={ __( 'Space between items', 'kubio' ) }
				path={ [ 'padding.left', 'padding.right' ] }
				units={ [ 'px' ] }
				{ ...buttonsGeneralOptions }
			/>
		</>
	);
};

const Panel = () => {
	return (
		<>
			<KubioPanelBody title={ __( 'Pagination', 'kubio' ) }>
				<PaginationNumbersStyleControls />
			</KubioPanelBody>
		</>
	);
};

const PaginationNumbersStyle = compose( withColibriDataAutoSave() )( Panel );

export { PaginationNumbersStyle };
