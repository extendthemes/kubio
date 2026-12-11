import { PanelWrapper } from '../../../common/components/panel-wrapper';
import {
	GradientColorPickerWithPath,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import {
	withComputedData,
	WithDataPathTypes,
	withObserveOtherBlocks,
} from '@kubio/core';

import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import {
	BACKGROUNDS_EFFECTS,
	HOVER_EFFECT_BORDER_TRANSITION_OPTIONS,
	HOVER_EFFECT_TYPE_OPTIONS,
	HOVER_EFFECT_TYPE_VALUES,
	LINES_EFFECTS,
} from '../../config';
import { ElementsEnum as DropdownElementsEnum } from '../../dropdown-menu/elements';
import { BackgroundEffectsSettings } from './pro';

const DropDownMenuEffects_ = ( props ) => {
	const { dataHelper: menuDataHelper } = props;
	const getProp = ( path, fallback, options = {} ) =>
		menuDataHelper?.getProp( path, fallback, options );

	const effectType = getProp(
		'hoverEffect.type',
		HOVER_EFFECT_TYPE_VALUES.NONE
	);

	const dropDownMenuBorderEffectOptions = {
		type: WithDataPathTypes.STYLE,
		style: DropdownElementsEnum.HOVER_EFFECT_BORDER,
	};

	const borderEffectsSettings = (
		<>
			<SelectControlWithPath
				label={ __( 'Button hover effect', 'kubio' ) }
				path={ 'hoverEffect.border.effect' }
				type={ WithDataPathTypes.PROP }
				options={ HOVER_EFFECT_BORDER_TRANSITION_OPTIONS }
			/>

			<GradientColorPickerWithPath
				path={ 'background' }
				label={ __( 'Line Color', 'kubio' ) }
				{ ...dropDownMenuBorderEffectOptions }
			/>
			<RangeWithUnitWithPath
				label={ __( 'Line thickness', 'kubio' ) }
				{ ...dropDownMenuBorderEffectOptions }
				max={ 100 }
				path="height"
			/>
		</>
	);

	return (
		<PanelWrapper
			as={ KubioPanelBody }
			withPanel={ props.withPanel ?? true }
			title={ __( 'Main menu effect', 'kubio' ) }
			initialOpen={ false }
		>
			<SelectControlWithPath
				label={ __( 'Button highlight type', 'kubio' ) }
				options={ withCurrentOption(
					HOVER_EFFECT_TYPE_OPTIONS,
					effectType
				) }
				path={ 'hoverEffect.type' }
				type={ WithDataPathTypes.PROP }
				footer={
					<ProMoreOptions
						label={ __( 'More hover effects in PRO', 'kubio' ) }
						urlArgs={ { source: 'menu', content: 'hover-effects' } }
					/>
				}
			/>

			{ effectType !== HOVER_EFFECT_TYPE_VALUES.NONE && (
				<>
					{ LINES_EFFECTS.indexOf( effectType ) !== -1 &&
						borderEffectsSettings }
					{ BACKGROUNDS_EFFECTS.indexOf( effectType ) !== -1 && (
						<BackgroundEffectsSettings { ...props } />
					) }
				</>
			) }
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const menuDataHelper = dataHelper.withClientId( ownProps.menuClientId );

	const menuItemsDataHelper = dataHelper.withClientId(
		ownProps.menuItemsClientId
	);

	const menuContext = {
		dataHelper: menuDataHelper,
	};

	const menuItemsContext = {
		dataHelper: menuItemsDataHelper,
	};

	return { menuContext, menuItemsContext };
};

const DropDownMenuEffects = compose(
	withComputedData( useComputed ),
	withObserveOtherBlocks( ( select, { menuClientId } ) => menuClientId )
)( DropDownMenuEffects_ );

export { DropDownMenuEffects };
