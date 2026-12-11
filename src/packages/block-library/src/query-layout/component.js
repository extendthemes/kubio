import { SectionFactory } from '../section/component';

const { Section: QueryLayout } = SectionFactory( {
	templateLock: 'insert',
	showSectionCog: false,
} );

export { QueryLayout };
