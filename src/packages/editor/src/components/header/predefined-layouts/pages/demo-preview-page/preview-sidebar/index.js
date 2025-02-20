import { useDemoPartsList } from '../use-demo-parts-list';
import { memo } from '@wordpress/element';
import { useDemoSitesData } from '../../../contexts';
import { Header } from './header';
import { Footer } from './footer';
import { Content } from './content';
import { ModalLayout } from '../../../modal-layout';

const PreviewSidebar = memo( () => {
	const { selectedDemoPart, demoPartsIsLoaded, currentDemoParts } =
		useDemoPartsList();

	const { currentDemoSite, onSelectDemo } = useDemoSitesData();

	return (
		<ModalLayout.Sidebar className="kubio-predefined-layouts__preview-page__sidebar">
			<Header onSelectDemo={ onSelectDemo } />
			<Content
				selectedDemoPart={ selectedDemoPart }
				currentDemoSite={ currentDemoSite }
				demoPartsIsLoaded={ demoPartsIsLoaded }
				currentDemoParts={ currentDemoParts }
			/>
			<Footer />
		</ModalLayout.Sidebar>
	);
} );

export { PreviewSidebar };
