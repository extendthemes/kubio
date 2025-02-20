import { addFilter } from '@wordpress/hooks';
import { useHandleInsert } from './section-ai-options/between-sections-inserter';
import GenerateSectionModal from './section-ai-options/generate-section-modal';
import { useIsAISetupComplete } from '../hooks/use-is-ai-setup-complete';

import './image-controls-ai-options';
import './section-ai-options';
import './text-ai-toolbar';
import './empty-page-checker';
import './generate-section-blocks';

addFilter( 'kubio.ai-filters', 'kubio-ai-filters', () => ( {
	useHandleInsert,
	useIsAISetupComplete,
	GenerateSectionModal,
} ) );
