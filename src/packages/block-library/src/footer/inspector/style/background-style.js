import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum, elementsByName } from '../../elements';
import { BackgroundSection } from '@kubio/controls';
import _ from 'lodash';

const Panel = ( props ) => {
	const styledElement = _.get( elementsByName, ElementsEnum.CONTAINER );

	return (
		<PanelBody title={ __( 'Background', 'kubio' ) }>
			<BackgroundSection
				styledElement={ styledElement }
				showPanelWrapper={ false }
				dataHelper={ props.dataHelper }
			/>
		</PanelBody>
	);
};

export default Panel;
