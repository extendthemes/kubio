import { DemoPartsContextWrapper } from './use-demo-parts-list';
import { DemoPartsImportContextWrapper } from './demo-part-importer';
import { DemoPreviewPage } from './demo-preview-page';
import { CheckDisabledImportWrapper } from './use-check-disabled-import';
import { memo } from '@wordpress/element';

const DemoPreviewPageWithContext = memo( ( props ) => {
	return (
		<DemoPartsContextWrapper>
			<DemoPartsImportContextWrapper>
				<CheckDisabledImportWrapper>
					<DemoPreviewPage { ...props } />
				</CheckDisabledImportWrapper>
			</DemoPartsImportContextWrapper>
		</DemoPartsContextWrapper>
	);
} );

export { DemoPreviewPageWithContext };
