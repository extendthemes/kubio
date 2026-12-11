import './components';
import { addFilter } from '@wordpress/hooks';
import { withInspectorControlsAdvancedPanel } from '@kubio/advanced-panel';
import {
	withNavigationHoverReporter,
	withSectionHoverReporter,
} from '../components/block-editor/section-switcher/hover-reporter';

addFilter(
	'editor.BlockEdit',
	'kubio/advancedPanel',
	withInspectorControlsAdvancedPanel
);

// the sections tell the canvas section switcher when they are hovered
addFilter(
	'kubio.blocks.section.extras',
	'kubio/section-extras/hover-reporter',
	withSectionHoverReporter
);

// a header's navigation too: its handles take the header designs' navigations
addFilter(
	'editor.BlockEdit',
	'kubio/navigation/hover-reporter',
	withNavigationHoverReporter
);
