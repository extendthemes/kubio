// kubio start: opt in through the site's own wp.privateApis ( top window ), with an identity fallback, instead of the
// bundled @wordpress/private-apis
/**
 * Internal dependencies
 */
import { requiredConsent } from './private-api-fallback-implementation';
import { identity } from 'lodash';

const fallback = () => ( {
	lock: identity,
	unlock: identity,
} );

// use in this form to ensure backward compatibility
const { __dangerousOptInToUnstableAPIsOnlyForCoreModules = fallback } =
	( top as any ).wp?.experiments || ( top as any ).wp?.privateApis || {};
// kubio end

export const { lock, unlock } =
	__dangerousOptInToUnstableAPIsOnlyForCoreModules(
		// kubio: the consent string from the fallback implementation
		requiredConsent,
		'@wordpress/block-editor'
	);
// kubio: expose unlock to the Kubio packages
( top as any ).kubioEditorUnlock = unlock;
