import { StyleInspectorControls } from '@kubio/inspectors';
import { BackgroundSection } from '@kubio/controls';
import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';
import { elementsByName, StylesEnum } from '../../elements';
import _ from 'lodash';

const Style = ( { afterBackgroundSection = null } ) => {
	const styledElement = _.get( elementsByName, StylesEnum.CONTAINER );
	return (
		<StyleInspectorControls>
			<BackgroundSection styledElement={ styledElement }>
				<ProMoreOptions
					label={ __(
						'More background options available in PRO',
						'kubio'
					) }
					urlArgs={ { source: 'background', content: 'row' } }
				/>
			</BackgroundSection>
			{ afterBackgroundSection }
		</StyleInspectorControls>
	);
};

export { Style };
