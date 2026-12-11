// TOGGLE THE STYLE WORKS
const STYLE_WORKERS_ENABLED = true;

const isInWindow =
	typeof WorkerGlobalScope === 'undefined' ||
	// eslint-disable-next-line no-undef
	! ( self instanceof WorkerGlobalScope );

const canCreateWorker =
	STYLE_WORKERS_ENABLED &&
	isInWindow &&
	window.Worker &&
	window._kubioStyleManagerWorkerURL;

let lastRequestId = 0;

const namedWorkerPromises = {};
const createWorkerPromise = ( promiseName = null ) => {
	if ( promiseName && namedWorkerPromises[ promiseName ] ) {
		return namedWorkerPromises[ promiseName ];
	}

	if ( ! canCreateWorker ) {
		return null;
	}

	// started by PHP in the page head, before any other script ( kubio_print_early_style_workers ): it loads while the
	// editor scripts load. Its own listeners recorded whether it already loaded or failed
	const early = promiseName
		? window.kubioStyleWorkers?.[ promiseName ]
		: null;

	let worker = early?.worker || null;
	if ( ! worker ) {
		try {
			worker = new window.Worker( window._kubioStyleManagerWorkerURL );
		} catch ( e ) {
			worker = null;
		}
	}

	if ( ! worker ) {
		return null;
	}

	let loaded = !! early?.loaded;
	let failed = false;

	// requests waiting for a response, by hash
	const pending = new Map();

	// messages sent before the worker finished loading
	const queue = [];

	const failAll = () => {
		failed = true;
		queue.length = 0;
		pending.forEach( ( { reject } ) => reject( 'WORKER_FAILED' ) );
		pending.clear();
	};

	// a single listener for all the requests, instead of one listener per request
	worker.addEventListener( 'message', ( event ) => {
		if ( event.data === 'WORKER_LOADED' ) {
			loaded = true;
			queue
				.splice( 0 )
				.forEach( ( message ) => worker.postMessage( message ) );
			return;
		}

		const { hash, payload, error } = event.data || {};
		const request = pending.get( hash );

		if ( ! request ) {
			return;
		}

		pending.delete( hash );

		if ( error ) {
			// eslint-disable-next-line no-console
			console.error( error );
			request.reject( 'WORKER_FAILED' );
		} else {
			request.resolve( payload );
		}
	} );

	worker.addEventListener( 'error', failAll );

	if ( early?.failed ) {
		failAll();
	}

	const workerPromise_ = ( action, payload = {} ) =>
		new Promise( ( resolve, reject ) => {
			if ( failed ) {
				reject( 'WORKER_FAILED' );
				return;
			}

			const hash = `${ action }_${ ++lastRequestId }`;
			const message = {
				hash,
				action,
				// the payload contains functions ( e.g. block type callbacks ) that can not be cloned
				payload: JSON.stringify( payload ),
			};

			pending.set( hash, { resolve, reject } );

			if ( loaded ) {
				worker.postMessage( message );
			} else {
				queue.push( message );
			}
		} );

	workerPromise_.isLoaded = () => loaded;
	// the requests sent and not answered yet ( the style manager holds its sheet update until they land )
	workerPromise_.pendingCount = () => pending.size;

	if ( promiseName ) {
		namedWorkerPromises[ promiseName ] = workerPromise_;
	}

	return workerPromise_;
};

export { createWorkerPromise };
