import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../blocks/accordion/elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	RangeWithUnitWithPath,
	ToggleGroup,
	SelectControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { useState } from '@wordpress/element';
import { properties } from '../../config';

const AccordionIconLayoutControls_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.ICON,
	};
	const { iconPositionIsLeft } = computed;
	return (
		<>
			<SelectControlWithPath
				label={ __( 'Icon position', 'kubio' ) }
				options={ properties.iconPosition.options }
				type={ WithDataPathTypes.PROP }
				path="accordionItems.iconPosition"
			/>

			<RangeWithUnitWithPath
				label={ __( 'Icon size', 'kubio' ) }
				max={ 30 }
				path={ 'size' }
				{ ...commonOptions }
			/>

			{ iconPositionIsLeft && (
				<RangeWithUnitWithPath
					label={ __( 'Icon spacing', 'kubio' ) }
					max={ 100 }
					path={ 'margin.right' }
					{ ...commonOptions }
				/>
			) }
		</>
	);
};

const useIconLayoutComputed = ( dataHelper ) => {
	const iconPosition = dataHelper.getProp( 'accordionItems.iconPosition' );
	const iconPositionIsLeft =
		iconPosition === properties.iconPosition.values.LEFT;

	return {
		iconPositionIsLeft,
	};
};

const AccordionIconLayoutControls = withComputedData( useIconLayoutComputed )(
	AccordionIconLayoutControls_
);

const IconPanel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.ICON,
	};

	const { currentState, setCurrentState } = computed;
	return (
		<KubioPanelBody title={ __( 'Icon', 'kubio' ) } initialOpen={ false }>
			<AccordionIconLayoutControls />

			<ToggleGroup
				label={ __( 'State', 'kubio' ) }
				options={ properties.titlesStates.options }
				value={ currentState }
				onChange={ setCurrentState }
			/>
			<ColorWithPath
				label={ __( 'Icon color', 'kubio' ) }
				path={ 'fill' }
				state={ currentState }
				{ ...commonOptions }
			/>
		</KubioPanelBody>
	);
};

const useComputed = () => {
	const [ currentState, setCurrentState ] = useState(
		properties.titlesStates.values.NORMAL
	);

	return {
		currentState,
		setCurrentState,
	};
};

const IconPanel = withComputedData( useComputed )( IconPanel_ );
export { IconPanel, AccordionIconLayoutControls };
