import { composeBlockWithStyle } from '@kubio/core';

import { RowProps } from './variations/styles';

import { name } from './block.json';

const Default = () => {
	return [];
};

const Factory = ( options = {}, children = [], asTemplate = true ) => {
	return composeBlockWithStyle(
		name,
		{
			props: RowProps.Default,
			...options,
		},
		children,
		asTemplate
	);
};

export { Default as RowDefault, Factory as RowFactory };
