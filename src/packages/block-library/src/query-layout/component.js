import { SectionFactory } from '../section/component';

const { Section: QueryLayout } = SectionFactory( {
	templateLock: 'insert',
	showSectionOptions: false,
} );

export { QueryLayout };
