import { memo } from '@wordpress/element';

import { ModalLayout } from '../../modal-layout';
import { Sidebar } from './sidebar';
import { Content } from './content';
import { Footer } from './footer';

const DemoSiteImportPage = memo( ( props ) => {
	return (
		<>
			<ModalLayout
				{ ...props }
				className="kubio-predefined-layouts__demo-site-import-page"
				sidebar={ <Sidebar /> }
				pageContent={ <Content /> }
				pageFooter={ <Footer /> }
			/>
		</>
	);
} );

export { DemoSiteImportPage };
