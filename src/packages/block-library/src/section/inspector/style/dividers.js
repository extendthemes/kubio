import { __ } from '@wordpress/i18n';
import { WithDataPathTypes } from '@kubio/core';
import { DividersControlWithPath, KubioPanelBody } from '@kubio/controls';
import { SectionElementsEnum } from '../../elements';

const DividersSection = ( props ) => {
	return (
		<KubioPanelBody
			title={ __( 'Dividers', 'kubio' ) }
			initialOpen={ false }
		>
			<DividersControlWithPath
				style={ SectionElementsEnum.OUTER }
				type={ WithDataPathTypes.STYLE }
				path={ 'separators' }
			/>
		</KubioPanelBody>
	);
};

export { DividersSection };
