import {
	getResponsiveMediaQueries,
	getViewportBreakpoints,
	getViewportBreakpointValueInPixels,
} from './utils/viewport';
import {
	getDuotoneFilter,
	getDuotoneStylesheet,
	getDuotoneUnsetStylesheet,
} from './utils/duotone';
import { resolveStyle } from './resolve-style';
import { getVariationStyle } from './variation';
// kubio: the fork's lock-unlock ( the package's own opts in to private APIs under its name, which WP 7.0 rejects; a
// re-export hop through a local ./lock-unlock showed as a module without exports in webpack )
import { lock } from '../lock-unlock';

export const privateApis = {};
lock( privateApis, {
	getResponsiveMediaQueries,
	getViewportBreakpoints,
	getViewportBreakpointValueInPixels,
	getDuotoneFilter,
	getDuotoneStylesheet,
	getDuotoneUnsetStylesheet,
	resolveStyle,
	getVariationStyle,
} );
