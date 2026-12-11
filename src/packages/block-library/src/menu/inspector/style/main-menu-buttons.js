import { PanelWrapper } from '../../../common/components/panel-wrapper';
import {
	ColorWithPath,
	RangeWithUnitControl,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import {
	withComputedData,
	WithDataPathTypes,
	withObserveOtherBlocks,
} from '@kubio/core';
import { useSessionProp } from '@kubio/editor-data';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import { ElementsEnum } from '../../menu-items-elements';

const mainMenuStates = [
	{ label: __( 'Normal', 'kubio' ), value: 'normal' },
	{ label: __( 'Hover', 'kubio' ), value: 'hover' },
	{ label: __( 'Active', 'kubio' ), value: 'menuButtonActive' },
];

const borderStylesOptions = [
	{ label: __( 'None', 'kubio' ), value: 'none' },
	{ label: __( 'Solid', 'kubio' ), value: 'solid' },
	{ label: __( 'Dashed', 'kubio' ), value: 'dashed' },
	{ label: __( 'Dotted', 'kubio' ), value: 'dotted' },
	{ label: __( 'Double', 'kubio' ), value: 'double' },
	{ label: __( 'Groove', 'kubio' ), value: 'groove' },
	{ label: __( 'Ridge', 'kubio' ), value: 'ridge' },
	{ label: __( 'Inset', 'kubio' ), value: 'inset' },
	{ label: __( 'Outset', 'kubio' ), value: 'outset' },
];

const MainMenuButtonsStyle_ = ( {
	menuName,
	menuClientId,
	dataHelper: menuDataHelper,
	withPanel = true,
	// only the colors, typography and spacing sections ( used in the block toolbar )
	basicOnly = false,
} ) => {
	const [ buttonState, setButtonState ] = useSessionProp(
		menuClientId,
		'main_button_state',
		'normal'
	);

	const mainMenuAOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.MAIN_MENU_A,
		state: buttonState === 'normal' ? undefined : buttonState,
	};

	const getSideValue = (
		prop,
		side,
		styledComponent = ElementsEnum.MAIN_MENU_LI
	) => {
		return menuDataHelper?.getStyle( `${ prop }.${ side }`, '', {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const getValue = ( prop, styledComponent = ElementsEnum.MAIN_MENU_LI ) => {
		return menuDataHelper?.getStyle( prop, '', {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const generateSidesSetter = (
		prop,
		sides,
		styledComponent = ElementsEnum.MAIN_MENU_LI
	) => {
		return ( nextValue ) => {
			const initialProp = menuDataHelper?.getStyle( prop );
			const nextProps = {};

			nextValue = { unit: 'px', value: '', ...nextValue };

			sides.forEach( ( side ) => ( nextProps[ side ] = nextValue ) );
			menuDataHelper.setStyle(
				prop,
				{
					...initialProp,
					...nextProps,
				},
				{
					type: WithDataPathTypes.STYLE,
					styledComponent,
				}
			);
		};
	};

	const generateSameValueSetter = (
		props,
		styledComponent = ElementsEnum.MAIN_MENU_LI
	) => {
		return ( nextValue ) => {
			props.forEach( ( prop ) => {
				menuDataHelper.setStyle( prop, nextValue, {
					type: WithDataPathTypes.STYLE,
					styledComponent,
				} );
			} );
		};
	};

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ withPanel }
			title={ __( 'Main menu buttons', 'kubio' ) }
		>
			<ToggleGroup
				options={ mainMenuStates }
				value={ buttonState }
				onChange={ setButtonState }
			/>
			<ColorWithPath
				label={ __( 'Background Color', 'kubio' ) }
				type={ WithDataPathTypes.STYLE }
				path={ 'background.color' }
				{ ...mainMenuAOptions }
			/>

			<ColorWithPath
				label={ __( 'Text Color', 'kubio' ) }
				type={ WithDataPathTypes.STYLE }
				path={ 'typography.color' }
				{ ...mainMenuAOptions }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...mainMenuAOptions }
				state={ 'normal' }
			/>

			<SeparatorHorizontalLine />

			{ menuName === NamesOfBlocks.DROPDOWN_MENU && (
				<RangeWithUnitWithPath
					label={ __( 'Space between buttons', 'kubio' ) }
					path={ 'gap' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.MAIN_MENU_UL }
				/>
			) }

			<RangeWithUnitControl
				label={ __( 'Button horizontal padding', 'kubio' ) }
				value={ getSideValue(
					'padding',
					'left',
					ElementsEnum.MAIN_MENU_A
				) }
				onChange={ generateSidesSetter(
					'padding',
					[ 'left', 'right' ],
					ElementsEnum.MAIN_MENU_A
				) }
			/>

			<RangeWithUnitControl
				label={ __( 'Button vertical padding', 'kubio' ) }
				value={ getSideValue(
					'padding',
					'top',
					ElementsEnum.MAIN_MENU_A
				) }
				onChange={ generateSidesSetter(
					'padding',
					[ 'top', 'bottom' ],
					ElementsEnum.MAIN_MENU_A
				) }
			/>

			{ ! basicOnly && (
				<>
					{ menuName === NamesOfBlocks.ACCORDION_MENU && (
						<>
							<SeparatorHorizontalLine />
							<SelectControlWithPath
								label={ __( 'Divider', 'kubio' ) }
								options={ borderStylesOptions }
								path={ 'border.bottom.style' }
								{ ...mainMenuAOptions }
								state={ 'normal' }
							/>
							{ 'none' !==
								getValue(
									'border.bottom.style',
									ElementsEnum.MAIN_MENU_A
								) && (
								<>
									<ColorWithPath
										label={ __( 'Divider color', 'kubio' ) }
										path={ 'border.bottom.color' }
										{ ...mainMenuAOptions }
										state={ 'normal' }
									/>

									<RangeWithUnitWithPath
										label={ __(
											'Divider thickness',
											'kubio'
										) }
										path={ 'border.bottom.width' }
										{ ...mainMenuAOptions }
										state={ 'normal' }
									/>
								</>
							) }
						</>
					) }

					<SeparatorHorizontalLine />

					<RangeWithUnitControl
						label={ __( 'Dropdown icon spacing', 'kubio' ) }
						value={ getSideValue(
							'margin',
							'left',
							ElementsEnum.MAIN_MENU_ICON
						) }
						onChange={ generateSidesSetter(
							'margin',
							[ 'left', 'right' ],
							ElementsEnum.MAIN_MENU_ICON
						) }
					/>

					<RangeWithUnitControl
						label={ __( 'Dropdown icon size', 'kubio' ) }
						value={ getValue(
							'width',
							ElementsEnum.MAIN_MENU_ICON
						) }
						onChange={ generateSameValueSetter(
							[ 'width', 'height' ],
							ElementsEnum.MAIN_MENU_ICON
						) }
					/>
				</>
			) }
		</PanelWrapper>
	);
};

const MainMenuButtonsStyle = compose(
	withComputedData(),
	withObserveOtherBlocks( ( select, { menuClientId } ) => menuClientId )
)( MainMenuButtonsStyle_ );

export { MainMenuButtonsStyle };
