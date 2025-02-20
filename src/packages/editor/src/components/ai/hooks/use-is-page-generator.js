import { useGlobalSessionProp } from '@kubio/editor-data';
import shortid from 'shortid';

const key = 'IS_AI_PAGE_GENERATING_' + shortid.generate();

const useIsAIPageGenerating = () => {
	return useGlobalSessionProp( key );
};

export { useIsAIPageGenerating };
