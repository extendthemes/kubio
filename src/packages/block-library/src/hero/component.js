import { SectionFactory } from '../section/component';
import { template } from './default';
import { heroMenuItems } from './config';
const { Section: Hero } = SectionFactory( {
	// template,
	menuItems: heroMenuItems,
	isHero: true,
} );

export { Hero };
