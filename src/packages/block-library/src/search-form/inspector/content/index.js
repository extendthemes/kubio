import { ContentInspectorControls } from '@kubio/inspectors';
import { WithDataPathTypes } from '@kubio/core';
import { SelectControlWithPath, KubioPanelBody } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { InputProperties } from './input-properties';
import { ButtonProperties } from './button-properties';

const layoutTypes = [
	{ label: __( 'Input and button', 'kubio' ), value: 'inputAndButton' },
	{ label: __( 'Input only', 'kubio' ), value: 'inputOnly' },
	//{ label: __('Button with lightbox', 'kubio'), value: 'iconWithLightbox' },
];

// input and button / input only, in the settings panel and the toolbar Layout popover
const SearchFormLayoutControl = () => (
	<SelectControlWithPath
		label={ __( 'Layout', 'kubio' ) }
		options={ layoutTypes }
		type={ WithDataPathTypes.PROP }
		path="layout"
	/>
);

// the placeholder and the button, in the settings panel and the toolbar Search settings popover
const SearchFormSettingsControls = () => (
	<>
		<InputProperties />
		<ButtonProperties />
	</>
);

const Content = () => {
	return (
		<ContentInspectorControls>
			<KubioPanelBody title={ __( 'Search Properties', 'kubio' ) }>
				<SearchFormLayoutControl />
				<SearchFormSettingsControls />
			</KubioPanelBody>
		</ContentInspectorControls>
	);
};

export { Content, SearchFormLayoutControl, SearchFormSettingsControls };
