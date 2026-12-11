import { __ } from '@wordpress/i18n';
import { ElementsEnum, elementsByName } from '../../elements';
import { BackgroundSection, KubioPanelBody } from '@kubio/controls';
import _ from 'lodash';

const Panel = ( props ) => {
	const styledElement = _.get( elementsByName, ElementsEnum.CONTAINER );

	return (
		<KubioPanelBody title={ __( 'Background', 'kubio' ) }>
			<BackgroundSection
				styledElement={ styledElement }
				showPanelWrapper={ false }
				dataHelper={ props.dataHelper }
			/>
		</KubioPanelBody>
	);
};

export default Panel;
