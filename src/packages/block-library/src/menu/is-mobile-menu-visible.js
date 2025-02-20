import { SHOW_OFFSCREEN_MENU_ON_VALUES } from './dropdown-menu/config';

const isMobileMenuVisibleOnMedia = ( mobileVilibisityAttr, media ) => {
	mobileVilibisityAttr =
		mobileVilibisityAttr || SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE;
	switch ( mobileVilibisityAttr ) {
		case SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE:
			return media === 'mobile';

		case SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE_TABLET:
			return media === 'mobile' || media === 'tablet';

		case SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE_TABLET_DESKTOP:
			return true;

		default:
			return false;
	}
};

export { isMobileMenuVisibleOnMedia };
