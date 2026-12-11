import {
	useDataHelperDefaultOptionsContext,
	useKubioBlockContext,
	withColibriPath,
} from '@kubio/core';
import { UpgradeToPro } from '@kubio/pro';
import { BaseControl } from '@wordpress/components';
import { ControlNotice } from '../../notices/control-notice';
import { __ } from '@wordpress/i18n';
import {
	PopoverOptionsButton,
	SelectWithIconControl,
	SeparatorHorizontalLine,
} from '../../components';
import GutentagRangeControl from '../../components/range-control/range-control';
import CustomGradientPicker from '../../components/custom-gradient-picker';
import { RangeWithUnitWithPath } from '../wrappers/range-with-unit-wrapper';

// Filters and effects ( the Advanced panel, the toolbar button ): the upgrade notice; the PRO build's controls below
let EffectsControl = () => (
	<div className="kubio-pro-inline-upgrade">
		<UpgradeToPro
			message={ __(
				'Filters and effects are available in Kubio PRO.',
				'kubio'
			) }
			urlArgs={ { source: 'effects', content: 'effects' } }
		/>
	</div>
);
let GlassControl = () => null;
let FiltersControl = () => null;
let FadeEdgesControl = () => null;


export { EffectsControl, GlassControl, FiltersControl, FadeEdgesControl };
