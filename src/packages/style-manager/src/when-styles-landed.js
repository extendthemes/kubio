import { styleManagerInstance } from './manager';
import { createWorkerPromise } from './worker';

/**
 * Whether block styles are still on their way in a document: requests to the style worker not answered yet, or a
 * sheet update scheduled / pending.
 *
 * @param {Document} ownerDocument the document the styles go to ( the canvas )
 * @return {boolean} true while styling
 */
export const isStylingDocument = ( ownerDocument ) => {
	const worker = createWorkerPromise( 'block-style-renderer' );
	const manager = styleManagerInstance( ownerDocument );
	return (
		worker?.pendingCount?.() > 0 ||
		!! manager?._updateScheduled ||
		!! manager?.hasPendingChanges
	);
};

/**
 * Calls back once the styles of a change landed in the document: after some styling was seen, the requests went quiet
 * for `quietFor`. A change that renders its blocks in waves ( a switched section ) sends its requests in waves, so the
 * quiet has to last a while; a change may also send its requests only after a while ( React renders first ), so the
 * quiet counts from the first styling seen. Nothing seen by `nothingSeenAfter`: the styles were already there.
 *
 * @param {Document} ownerDocument            the document the styles go to ( the canvas )
 * @param {Function} callback                 called once
 * @param {Object}   options
 * @param {number}   options.quietFor         ms with no styling after some was seen
 * @param {number}   options.nothingSeenAfter ms to wait for the first styling
 * @param {number}   options.maxWait          ms at most
 * @return {Function} cancels it ( the callback is not called )
 */
export const whenStylesLanded = (
	ownerDocument,
	callback,
	{ quietFor = 400, nothingSeenAfter = 1500, maxWait = 5000 } = {}
) => {
	const startedAt = Date.now();
	let seen = false;
	let quietSince = null;
	let timer = null;
	let cancelled = false;

	const tick = () => {
		if ( cancelled ) {
			return;
		}
		const now = Date.now();
		if (
			ownerDocument?.defaultView &&
			isStylingDocument( ownerDocument )
		) {
			seen = true;
			quietSince = null;
		} else if ( quietSince === null ) {
			quietSince = now;
		}

		const isQuiet = quietSince !== null && now - quietSince >= quietFor;
		if (
			( seen && isQuiet ) ||
			( ! seen && now - startedAt >= nothingSeenAfter ) ||
			now - startedAt >= maxWait
		) {
			callback();
			return;
		}
		timer = setTimeout( tick, 50 );
	};

	tick();

	return () => {
		cancelled = true;
		clearTimeout( timer );
	};
};
