// kubio: file added by Kubio ( compose's private APIs with a WP 7.0 fallback: 7.0 has no compose privateApis, so a
// module level unlock( composePrivateApis ) would throw and stop the whole fork from loading )
import { privateApis as composePrivateApis } from '@wordpress/compose';
import { unlock } from '../lock-unlock';
import vendoredSubscribeDelegatedListener from './compose/subscribe-delegated-listener';

const core: any = composePrivateApis ? unlock( composePrivateApis ) : {};

export const subscribeDelegatedListener: typeof vendoredSubscribeDelegatedListener =
	core.subscribeDelegatedListener ?? vendoredSubscribeDelegatedListener;
