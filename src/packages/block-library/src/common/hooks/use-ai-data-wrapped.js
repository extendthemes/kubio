const DUMMY_CONTEXT = {
	siteContext: {},
	pageContext: {},
	isFrontPage: false,
	isRegenerate: false,
	record: {},
	pageTitle: '',
	isMultiPage: false,
	isAIConnected: false,
	frontPageEntity: {},
	blogPageEntity: {},
	isDefaultEditor: true,
};

export const useAIDataWrapped = () => {
	// eslint-disable-next-line no-undef
	if ( kubio?.ai?.useAIData ) {
		// eslint-disable-next-line no-undef
		return kubio.ai.useAIData();
	}

	return [ DUMMY_CONTEXT ];
};
