import { useEffect, useRef } from '@wordpress/element';
import { addAction, removeAction } from '@wordpress/hooks';
import { generateId } from '@kubio/utils';

export const useAddWPAction = ( action, onTrigger ) => {
	const actionTriggerRef = useRef( onTrigger );
	const actionNamespace = useRef(
		`kubio.react.action-hook.${ generateId() }`
	);

	actionTriggerRef.current = onTrigger;

	useEffect( () => {
		const namespace = actionNamespace.current;
		addAction( action, namespace, ( ...args ) => {
			onTrigger( ...args );
		} );

		return () => {
			removeAction( action, namespace );
		};
	}, [ action, onTrigger ] );
};
