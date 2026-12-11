import { StyleInspectorControls } from '@kubio/inspectors';
import { BackgroundSection } from '@kubio/controls';
import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';
import { DividersSection } from './dividers';
import { elementsByName, SectionElementsEnum } from '../../elements';
import _ from 'lodash';

const Style = () => {
	const styledElement = _.get( elementsByName, SectionElementsEnum.OUTER );

	return (
		<StyleInspectorControls>
			<BackgroundSection styledElement={ styledElement }>
				<ProMoreOptions
					label={ __(
						'More background options available in PRO',
						'kubio'
					) }
					urlArgs={ { source: 'background', content: 'section' } }
				/>
			</BackgroundSection>
			<DividersSection />
		</StyleInspectorControls>
	);
};

export { Style };
