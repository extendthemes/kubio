import { useGlobalSessionProp } from '@kubio/editor-data';
import { generateId } from '@kubio/utils';

const key = 'IS_AI_PAGE_GENERATING_' + generateId();

const useIsAIPageGenerating = () => {
	return useGlobalSessionProp( key );
};

export { useIsAIPageGenerating };
