import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { WithDataPathTypes } from '@kubio/core';
import { ColorWithPath, BoxUnitValueControlWithPath } from '@kubio/controls';

const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.FORM_CONTAINER,
	};
	return (
		<PanelBody title={ __( 'Form container', 'kubio' ) }>
			<ColorWithPath
				label={ __( 'Background color', 'kubio' ) }
				path={ 'background.color' }
				{ ...commonOptions }
			/>
			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

export default Panel;
