import { name } from '../block.json';
import { composeBlockWithStyle } from '@kubio/core';
import { ColumnStyles } from '../variations/styles';
import _ from 'lodash';
const Factory = ( options = {}, children = [], asTemplate = true ) => {
	return composeBlockWithStyle(
		name,
		_.merge(
			{},
			{
				style: ColumnStyles.Default,
			},
			options
		),
		children,
		asTemplate
	);
};

export { Factory as ColumnFactory };
