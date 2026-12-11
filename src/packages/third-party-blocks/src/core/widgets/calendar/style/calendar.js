import {
	ColorWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import * as properties from '../config';
import { elementsEnum } from '../settings';

const CalendarPanel = () => {
	const tableHeadOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_TABLE_HEAD,
	};
	const tableBodyOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_TABLE_BODY,
	};

	const todayOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_TODAY,
	};

	const [ currentState, setCurrentState ] = useState(
		properties.states.values.NORMAL
	);

	return (
		<KubioPanelBody title={ __( 'Calendar', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Table head background', 'kubio' ) }
				path={ 'background.color' }
				{ ...tableHeadOptions }
			/>
			<TypographyControlPopupWithPath
				label={ __( 'Table head typography', 'kubio' ) }
				path={ 'typography' }
				withColor
				{ ...tableHeadOptions }
			/>
			<ColorWithPath
				label={ __( 'Table borders', 'kubio' ) }
				path={ 'borderColor' }
				{ ...tableBodyOptions }
			/>

			<SeparatorHorizontalLine />

			<ToggleGroup
				options={ properties.states.options }
				value={ currentState }
				onChange={ setCurrentState }
			/>
			<ColorWithPath
				label={ __( 'Today background color', 'kubio' ) }
				path={ 'background.color' }
				state={ currentState }
				{ ...todayOptions }
			/>
			<ColorWithPath
				label={
					// translators: the colour of the cell of the current day ( today ) in the calendar widget
					__( 'Today color', 'kubio' )
				}
				path={ 'typography.color' }
				state={ currentState }
				{ ...todayOptions }
			/>
		</KubioPanelBody>
	);
};

export default CalendarPanel;
