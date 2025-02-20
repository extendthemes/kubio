import { __ } from '@wordpress/i18n';

import {
	KubioPanelBody,
	BoxShadowWithPath,
	BordersAndRadiusWithPath,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';

const Panel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.IMAGE,
	};
	return (
		<KubioPanelBody title={ __( 'Avatar', 'kubio' ) }>
			<BoxShadowWithPath
				label={ __( 'Box shadow', 'kubio' ) }
				path={ 'boxShadow' }
				showReset={ true }
				{ ...commonOptions }
			/>
			<BordersAndRadiusWithPath
				label={ __( 'Border', 'kubio' ) }
				path={ 'border' }
				{ ...commonOptions }
			/>
		</KubioPanelBody>
	);
};

export default Panel;
