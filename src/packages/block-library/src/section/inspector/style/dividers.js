import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import { DividersControlWithPath, KubioPanelBody } from '@kubio/controls';
import { SectionElementsEnum } from '../../elements';

const DividersSection = ( { withPanel = true } ) => {
	const content = (
		<DividersControlWithPath
			style={ SectionElementsEnum.OUTER }
			type={ WithDataPathTypes.STYLE }
			path={ 'separators' }
		/>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody
			title={ __( 'Dividers', 'kubio' ) }
			initialOpen={ false }
		>
			{ content }
		</KubioPanelBody>
	);
};

export { DividersSection };
