import { StyleInspectorControls } from '@kubio/inspectors';
import { BackgroundSection } from '@kubio/controls';
import { DividersSection } from '../../../section/inspector/style/dividers';
import { elementsByName, SectionElementsEnum } from '../../elements';
import _ from 'lodash';

const Style = () => {
	const styledElement = _.get( elementsByName, SectionElementsEnum.OUTER );

	return (
		<StyleInspectorControls>
			<BackgroundSection styledElement={ styledElement } />
			<DividersSection />
		</StyleInspectorControls>
	);
};

export { Style };
