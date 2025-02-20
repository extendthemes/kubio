import { createSlotFill } from '@wordpress/components';
import { useSlotHasFills } from '@kubio/core';

import FullscreenModeClose from '../fullscreen-mode-close';

const name = '__experimentalSiteEditorMainDashboardButton';

const { Fill, Slot } = createSlotFill( name );

const MainDashboardButton = Fill;
MainDashboardButton.Slot = Slot;
MainDashboardButton.slotName = name;

export const CloseButton = () => {
	const hasFills = useSlotHasFills( MainDashboardButton.slotName );

	if ( ! hasFills ) {
		return <FullscreenModeClose />;
	}

	return <MainDashboardButton.Slot bubblesVirtually />;
};

export default MainDashboardButton;
