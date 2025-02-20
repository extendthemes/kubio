import { __ } from '@wordpress/i18n';

import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../blocks/accordion/elements';
import { BordersAndRadiusWithPath, KubioPanelBody } from '@kubio/controls';

const AccordionPanel = () => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.OUTER,
	};
	return (
		<KubioPanelBody title={ __( 'Accordion', 'kubio' ) }>
			<BordersAndRadiusWithPath path={ 'border' } { ...commonOptions } />
		</KubioPanelBody>
	);
};

export { AccordionPanel };
