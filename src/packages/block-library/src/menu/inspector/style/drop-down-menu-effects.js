import {
	GradientColorPickerWithPath,
	RangeControl,
	RangeWithUnitWithPath,
	SelectControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import {
	withComputedData,
	WithDataPathTypes,
	withObserveOtherBlocks,
} from '@kubio/core';
import { PanelBody } from '@wordpress/components';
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
		<KubioPanelBody
			title={ __( 'Main menu effect', 'kubio' ) }
			initialOpen={ false }
		>
			<SelectControlWithPath
				label={ __( 'Button highlight type', 'kubio' ) }
				options={ HOVER_EFFECT_TYPE_OPTIONS }
				path={ 'hoverEffect.type' }
				type={ WithDataPathTypes.PROP }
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
		</KubioPanelBody>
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
