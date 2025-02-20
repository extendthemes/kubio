import { StyleInspectorControls } from '@kubio/inspectors';
import BackgroundAndBorderSection from '../../../../icon/inspector/style/background-and-border';
import IconSection from '../../../../icon/inspector/style/icon';
import { ElementsEnum } from '../../elements';

const Style = () => {
	return (
		<StyleInspectorControls>
			<IconSection styledElement={ ElementsEnum.ICON } />
			<BackgroundAndBorderSection styledElement={ ElementsEnum.ICON } />
		</StyleInspectorControls>
	);
};

export { Style };
