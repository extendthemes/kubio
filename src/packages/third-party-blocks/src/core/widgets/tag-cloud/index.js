import { addStyleSupport } from '@kubio/core';

// metadata
import { name } from './support.json';
import { support } from './settings';

// panels
import { StylePanel as stylePanel } from './style';

addStyleSupport( name, {
	support,
	stylePanel,
} );
