import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { STORE_KEY } from '../../../store/constants';
import {
	NestedSidebar,
	NestedSidebarGroup,
	NestedSidebarLink,
	NestedSidebarRoot,
	ROOT_SIDEBAR,
} from '../../nested-sidebar';
import { ColorSchemePanel } from '../navigation-site-settings/panel-sidebars/color-scheme';
import { EffectsSettings } from '../navigation-site-settings/panel-sidebars/effects';
import { FormElementsSettings } from '../navigation-site-settings/panel-sidebars/form-elements';
import { GlobalTypographyPanel } from '../navigation-site-settings/panel-sidebars/global-typography';
import { SpacingSettings } from '../navigation-site-settings/panel-sidebars/spacing';
import { QuickStyles } from './quick-styles';
import { TypographyPresets } from './style-presets/typography-presets';

// the look of the site in one place: the quick styles, then the design settings, each on a screen of its own ( the color palettes are in
// Color Scheme, the typography presets in Typography )
// ( the nested sidebars of the "general-style" namespace: other places open them, e.g. the typography "Edit theme
// defaults" button )
const DESIGN_SCREENS = [
	{
		name: 'color-scheme',
		title: __( 'Color Scheme', 'kubio' ),
		Panel: ColorSchemePanel,
	},
	{
		name: 'typography',
		title: __( 'Typography', 'kubio' ),
		Panel: GlobalTypographyPanel,
	},
	{
		name: 'spacing',
		title: __( 'Spacing', 'kubio' ),
		Panel: SpacingSettings,
	},
	{
		name: 'effects',
		title: __( 'Effects', 'kubio' ),
		Panel: EffectsSettings,
	},
	{
		name: 'form-elements',
		title: __( 'Form Elements', 'kubio' ),
		Panel: FormElementsSettings,
	},
];

export const NavigationGeneralStylePanel = ( { name } ) => {
	// the design screens the integrations add ( e.g. WooCommerce ), after the others
	const additionalSidebars = useSelect(
		( select ) =>
			select( STORE_KEY ).getAdditionalNestedSidebars( 'general-style' ),
		[]
	);

	return (
		<div className="kubio-sidebar kubio-site-navigation-panel kubio-site-navigation-panel--general-style">
			<NestedSidebarRoot namespace={ name } main={ ROOT_SIDEBAR }>
				<NestedSidebar
					name={ ROOT_SIDEBAR }
					title={ __( 'Design', 'kubio' ) }
				>
					<QuickStyles />
					<NestedSidebarGroup title={ __( 'Site design', 'kubio' ) }>
						{ DESIGN_SCREENS.map( ( screen ) => (
							<NestedSidebarLink
								key={ screen.name }
								name={ screen.name }
								label={ screen.title }
							/>
						) ) }
						{ additionalSidebars.map( ( sidebar ) => (
							<NestedSidebarLink
								key={ sidebar.name }
								name={ sidebar.name }
								label={ sidebar.title }
							/>
						) ) }
					</NestedSidebarGroup>
				</NestedSidebar>

				{ DESIGN_SCREENS.map(
					( { name: screenName, title, Panel } ) => (
						<NestedSidebar
							key={ screenName }
							name={ screenName }
							title={ title }
							parent={ ROOT_SIDEBAR }
						>
							<Panel />
						</NestedSidebar>
					)
				) }

				{ /* under Typography: its "Typography Presets" link and the Quick styles typography "View all" open it */ }
				<NestedSidebar
					name="typography-presets"
					title={ __( 'Typography Presets', 'kubio' ) }
					parent="typography"
				>
					<PanelBody className="kubio-style-preset-panel">
						<TypographyPresets />
					</PanelBody>
				</NestedSidebar>

				{ additionalSidebars.map( ( sidebar ) => (
					<NestedSidebar
						key={ sidebar.name }
						name={ sidebar.name }
						title={ sidebar.title }
						parent={ sidebar.parent || ROOT_SIDEBAR }
					>
						{ sidebar.render() }
					</NestedSidebar>
				) ) }
			</NestedSidebarRoot>
		</div>
	);
};
