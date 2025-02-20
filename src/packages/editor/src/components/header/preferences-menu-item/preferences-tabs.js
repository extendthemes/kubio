import { TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { SectionsTab } from './sections-tab';

export const PreferencesTabs = () => {
	const tabs = [
		{
			name: 'sections',
			title: __( 'Sections', 'kubio' ),
			className: 'kubio__preferences-sections',
			component: <SectionsTab />,
		},
	];
	return (
		<>
			<TabPanel
				className="interface-preferences__tabs"
				activeClass="is-active"
				orientation="vertical"
				tabs={ tabs }
			>
				{ ( tab ) => tab.component }
			</TabPanel>
		</>
	);
};
