import {
	BoxShadowWithPath,
	ColorWithPath,
	RangeWithUnitControl,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
	RangeControl,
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
import { isObject } from 'lodash';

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

const SubMenuButtonsStyle_ = ( {
	menuName,
	menuClientId,
	dataHelper: menuDataHelper,
} ) => {
	const [ buttonState, setButtonState ] = useSessionProp(
		menuClientId,
		'submenu_button_state',
		'normal'
	);

	const subMenuLiOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.SUB_MENU_LI,
		state: buttonState === 'normal' ? undefined : buttonState,
	};

	const subMenuLiOptionsStateless = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.SUB_MENU_LI,
		state: 'normal',
	};

	const subMenuAOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.SUB_MENU_A,
		state: buttonState === 'normal' ? undefined : buttonState,
	};

	const subMenuULOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.SUB_MENU_UL,
	};

	const getSideValue = (
		prop,
		side,
		styledComponent = ElementsEnum.SUB_MENU_LI
	) => {
		return menuDataHelper?.getStyle( `${ prop }.${ side }`, '', {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const getValue = ( prop, styledComponent = ElementsEnum.SUB_MENU_LI ) => {
		return menuDataHelper?.getStyle( prop, '', {
			type: WithDataPathTypes.STYLE,
			styledComponent,
		} );
	};

	const isAccordionMenu = menuName === NamesOfBlocks.ACCORDION_MENU;

	const generateSidesSetter = (
		prop,
		sides,
		styledComponent = ElementsEnum.SUB_MENU_LI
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

	const subMenuDistance = menuDataHelper?.getStyle(
		'height',
		{ value: 0, unit: 'px' },
		{
			type: WithDataPathTypes.STYLE,
			styledComponent: ElementsEnum.FIRST_SUB_MENU_UL_BEFORE,
		}
	).value;

	const setSubMenuDistance = ( value ) => {
		menuDataHelper.setStyle(
			'margin.top',
			isObject( value ) ? value : { value, unit: 'px' },
			{
				type: WithDataPathTypes.STYLE,
				styledComponent: ElementsEnum.FIRST_SUB_MENU_UL,
			}
		);

		menuDataHelper.setStyle(
			'height',
			isObject( value ) ? value : { value, unit: 'px' },
			{
				type: WithDataPathTypes.STYLE,
				styledComponent: ElementsEnum.FIRST_SUB_MENU_UL_BEFORE,
			}
		);
	};

	const generateSameValueSetter = (
		props,
		styledComponent = ElementsEnum.SUB_MENU_LI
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
		<KubioPanelBody
			title={ __( 'Submenu Buttons', 'kubio' ) }
			initialOpen={ false }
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
				{ ...subMenuAOptions }
			/>

			<ColorWithPath
				label={ __( 'Text Color', 'kubio' ) }
				type={ WithDataPathTypes.STYLE }
				path={ 'color' }
				{ ...subMenuAOptions }
			/>
			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...subMenuAOptions }
				state={ 'normal' }
			/>

			{ isAccordionMenu && (
				<>
					<SeparatorHorizontalLine />

					<RangeWithUnitWithPath
						label={ __( 'Submenu offset', 'kubio' ) }
						units={ [ 'px', 'em' ] }
						path={ '--kubio-accordion-menu-offset' }
						style={ ElementsEnum.MAIN_MENU_UL }
						type={ WithDataPathTypes.STYLE }
						state={ 'normal' }
					/>
				</>
			) }

			<SeparatorHorizontalLine />

			<RangeWithUnitControl
				label={ __( 'Button horizontal padding', 'kubio' ) }
				value={ getSideValue(
					'padding',
					'left',
					ElementsEnum.SUB_MENU_A
				) }
				onChange={ generateSidesSetter(
					'padding',
					[ 'left', 'right' ],
					ElementsEnum.SUB_MENU_A
				) }
			/>

			<RangeWithUnitControl
				label={ __( 'Button vertical padding', 'kubio' ) }
				value={ getSideValue(
					'padding',
					'top',
					ElementsEnum.SUB_MENU_A
				) }
				onChange={ generateSidesSetter(
					'padding',
					[ 'top', 'bottom' ],
					ElementsEnum.SUB_MENU_A
				) }
			/>
			<SeparatorHorizontalLine />
			<SelectControlWithPath
				label={ __( 'Divider', 'kubio' ) }
				options={ borderStylesOptions }
				path={ 'border.bottom.style' }
				{ ...subMenuAOptions }
				state={ 'normal' }
			/>

			{ 'none' !==
				getValue( 'border.bottom.style', ElementsEnum.SUB_MENU_A ) && (
				<>
					<ColorWithPath
						label={ __( 'Divider color', 'kubio' ) }
						path={ 'border.bottom.color' }
						{ ...subMenuAOptions }
						state={ 'normal' }
					/>

					<RangeWithUnitWithPath
						label={ __( 'Divider thickness', 'kubio' ) }
						path={ 'border.bottom.width' }
						{ ...subMenuAOptions }
						state={ 'normal' }
					/>
				</>
			) }
			<SeparatorHorizontalLine />

			<RangeWithUnitControl
				label={ __( 'Dropdown icon spacing', 'kubio' ) }
				value={ getSideValue(
					'margin',
					'left',
					ElementsEnum.SUB_MENU_ICON
				) }
				onChange={ generateSidesSetter(
					'margin',
					[ 'left', 'right' ],
					ElementsEnum.SUB_MENU_ICON
				) }
			/>

			<RangeWithUnitControl
				label={ __( 'Dropdown icon size', 'kubio' ) }
				value={ getValue( 'width', ElementsEnum.SUB_MENU_ICON ) }
				onChange={ generateSameValueSetter(
					[ 'width', 'height' ],
					ElementsEnum.SUB_MENU_ICON
				) }
			/>

			{ menuName === NamesOfBlocks.DROPDOWN_MENU && (
				<>
					<SeparatorHorizontalLine />

					<RangeControl
						label={ __( 'Submenu spacing', 'kubio' ) }
						value={ subMenuDistance }
						onChange={ setSubMenuDistance }
						min={ 0 }
						max={ 100 }
					/>

					<SeparatorHorizontalLine />

					<BoxShadowWithPath
						label={ __( 'Submenu shadow', 'kubio' ) }
						path={ 'boxShadow' }
						allowInset={ false }
						{ ...subMenuULOptions }
					/>
				</>
			) }
		</KubioPanelBody>
	);
};

const SubMenuButtonsStyle = compose(
	withComputedData(),
	withObserveOtherBlocks( ( select, { menuClientId } ) => menuClientId )
)( SubMenuButtonsStyle_ );

export { SubMenuButtonsStyle };
