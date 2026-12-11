import { BackgroundSection } from '@kubio/controls';
import { StyleInspectorControls } from '@kubio/inspectors';
import { ProMoreOptions } from '@kubio/pro';
import { __ } from '@wordpress/i18n';
import { get } from 'lodash';
import { elementsByName, SectionElementsEnum } from '../../elements';

/**
 * The top bar's Style tab: its background only ( no dividers, no full screen: the section's options a top bar does
 * not need, decided 2026-11-04 ).
 */
const Style = () => {
	const styledElement = get( elementsByName, SectionElementsEnum.OUTER );

	return (
		<StyleInspectorControls>
			<BackgroundSection styledElement={ styledElement }>
				<ProMoreOptions
					label={ __(
						'More background options available in PRO',
						'kubio'
					) }
					urlArgs={ { source: 'background', content: 'top-bar' } }
				/>
			</BackgroundSection>
		</StyleInspectorControls>
	);
};

export { Style };
