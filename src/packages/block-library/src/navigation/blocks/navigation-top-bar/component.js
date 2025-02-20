import { SectionFactory } from '../../../section/component';
import { TopBarDefault } from './default';
import { topBarMenuItems } from './config';

const { Section: TopBar } = SectionFactory( {
	// template: TopBarDefault,
	menuItems: topBarMenuItems,
} );

export { TopBar };
