import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { WithDataPathTypes } from '@kubio/core';
import { ColorWithPath, BoxUnitValueControlWithPath } from '@kubio/controls';

const Panel = ( { withPanel = true, colorsAndAlign = false } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.FORM_CONTAINER,
	};
	return (
		<PanelWrapper
			withPanel={ withPanel }
			title={ __( 'Form container', 'kubio' ) }
		>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>
			{ ! colorsAndAlign && (
				<BoxUnitValueControlWithPath
					label={ __( 'Padding', 'kubio' ) }
					path={ 'padding' }
					capMin={ true }
					min={ 0 }
					{ ...commonOptions }
				/>
			) }
		</PanelWrapper>
	);
};

export default Panel;
