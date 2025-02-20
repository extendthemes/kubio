import { DemoListPageWithContext } from '../demo-list-page';
import { DemoPartsListPageWithContext } from '../demo-parts-list-page';
import { SectionsPageWithContext } from '../sections-page';
import { FavoritesPageWithContext } from '../favorites-page';
import { modalPagesValues } from './use-modal-pages';

const modalPageComponentByValue = {
	[ modalPagesValues.starterSite ]: DemoListPageWithContext,
	[ modalPagesValues.pages ]: DemoPartsListPageWithContext,
	[ modalPagesValues.sections ]: SectionsPageWithContext,
	[ modalPagesValues.favorites ]: FavoritesPageWithContext,
};

export { modalPageComponentByValue };
